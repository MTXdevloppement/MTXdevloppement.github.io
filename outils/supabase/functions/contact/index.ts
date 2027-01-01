// Reçoit une demande du formulaire, l'enregistre dans la table `demandes`, puis l'envoie par e-mail (Brevo).
// L'enregistrement passe d'abord : si l'e-mail échoue, la demande n'est pas perdue et repart avec la suivante.
// Chaque matin, la base rappelle cette fonction s'il reste une demande non partie, ou si rien n'est parti depuis 30 jours
// (voir relance() dans migrations/) : elle envoie alors un e-mail de contrôle, qui garde aussi la clé Brevo active.
// Secrets : BREVO_API_KEY (obligatoire pour l'e-mail), EXPEDITEUR et DESTINATAIRE (facultatifs).
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINES = ['https://mtx-developpement.fr', 'https://www.mtx-developpement.fr', 'http://127.0.0.1:8765'];
const STUDIO = 'mtxdeveloppement@gmail.com';
const PAR_HEURE = 5;
const BESOINS = { web: 'Site web', fid: 'Fidélité', app: 'Application', ia: 'Solution IA', nsp: 'Je ne sais pas encore' } as const;
const LANGUES: Record<string, string> = { fr: 'français', it: 'italien', en: 'anglais' };
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

type Demande = {
  id: string; cree_le: string; langue: string; profil: string; besoins: string[]; nom: string;
  email: string | null; telephone: string | null; message: string; page: string | null;
};

const ligne = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '');
const texte = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '');

async function empreinte(ip: string) {
  const enc = new TextEncoder();
  const cle = await crypto.subtle.importKey('raw', enc.encode(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', cle, enc.encode(ip)))].slice(0, 16).map((o) => o.toString(16).padStart(2, '0')).join('');
}

async function poster(subject: string, textContent: string, replyTo?: { email: string; name: string }) {
  const cle = Deno.env.get('BREVO_API_KEY');
  if (!cle) throw new Error('BREVO_API_KEY absente');
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'api-key': cle, 'content-type': 'application/json', accept: 'application/json' }, signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      sender: { name: 'Site MTX Studio', email: Deno.env.get('EXPEDITEUR') ?? STUDIO },
      to: [{ email: Deno.env.get('DESTINATAIRE') ?? STUDIO }], ...(replyTo ? { replyTo } : {}), subject, textContent,
    }),
  });
  if (!r.ok) throw new Error(`Brevo ${r.status} ${(await r.text()).slice(0, 200)}`);
}

async function envoyer(d: Demande) {
  const besoins = d.besoins.map((b) => BESOINS[b as keyof typeof BESOINS] ?? b).join(', ') || 'Non précisé';
  const corps = [
    `Nom : ${d.nom}`, `E-mail : ${d.email ?? 'non donné'}`, `Téléphone : ${d.telephone ?? 'non donné'}`,
    `Profil : ${d.profil === 'pro' ? 'Professionnel' : 'Particulier'}`, `Besoin : ${besoins}`,
    `Langue : ${LANGUES[d.langue]}`, `Page : ${d.page ?? '/'}`, '', d.message || '(pas de message)',
  ].join('\n');
  await poster(`Nouvelle demande : ${besoins} · ${d.nom}`, corps, d.email ? { email: d.email, name: d.nom } : undefined);
}

// Cette demande, puis celles des 7 derniers jours qui n'étaient pas parties.
async function expedier() {
  const { data } = await db.from('demandes').select('*').eq('envoyee', false).eq('suspecte', false)
    .gte('cree_le', new Date(Date.now() - 7 * 864e5).toISOString()).order('cree_le', { ascending: false }).limit(5);
  for (const d of (data ?? []) as Demande[]) {
    try { await envoyer(d); await db.from('demandes').update({ envoyee: true, erreur: null }).eq('id', d.id); }
    catch (e) { console.error('envoi', d.id, String(e)); await db.from('demandes').update({ erreur: String(e).slice(0, 300) }).eq('id', d.id); return; }
  }
}

// Appel du matin : les demandes en attente, puis un e-mail de contrôle si rien n'est parti depuis 30 jours.
async function controler() {
  await expedier();
  const mois = new Date(Date.now() - 30 * 864e5).toISOString();
  const { count } = await db.from('demandes').select('id', { count: 'exact', head: true }).eq('envoyee', true).gte('cree_le', mois);
  if (count) return;
  try {
    await poster('Contrôle du mois : le formulaire fonctionne', 'Aucune demande n’est arrivée par le site depuis 30 jours.\nCe message confirme que le formulaire et l’envoi des e-mails fonctionnent. Rien à faire.');
    await db.from('reglages').upsert({ cle: 'controle', valeur: 'ok', maj: new Date().toISOString() });
  } catch (e) { console.error('contrôle', String(e)); }
}

Deno.serve(async (req) => {
  const origine = req.headers.get('origin') ?? '';
  const entetes = { 'access-control-allow-origin': ORIGINES.includes(origine) ? origine : ORIGINES[0], 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', vary: 'origin', 'content-type': 'application/json' };
  const dire = (statut: number, o: unknown) => new Response(JSON.stringify(o), { status: statut, headers: entetes });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: entetes });
  if (req.method !== 'POST') return dire(405, { ok: false, erreur: 'methode' });

  let b: Record<string, unknown>;
  try { const brut = await req.text(); if (brut.length > 20000) return dire(413, { ok: false, erreur: 'taille' }); b = JSON.parse(brut); } catch { return dire(400, { ok: false, erreur: 'format' }); }
  if (!b || typeof b !== 'object') return dire(400, { ok: false, erreur: 'format' });

  if (typeof b.jeton === 'string') {   // jeton à usage unique, écrit par relance() juste avant l'appel
    const { data } = await db.from('reglages').delete().eq('cle', 'jeton').eq('valeur', b.jeton).select('cle');
    if (!data?.length) return dire(403, { ok: false, erreur: 'jeton' });
    EdgeRuntime.waitUntil(controler());
    return dire(200, { ok: true });
  }

  const nom = ligne(b.nom, 120), email = ligne(b.email, 200), telephone = ligne(b.telephone, 40);
  if (!nom) return dire(422, { ok: false, erreur: 'nom' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return dire(422, { ok: false, erreur: 'email' });
  if (telephone && telephone.replace(/\D/g, '').length < 6) return dire(422, { ok: false, erreur: 'telephone' });
  if (!email && !telephone) return dire(422, { ok: false, erreur: 'joignable' });

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  const qui = ip ? await empreinte(ip) : null;
  if (qui) {
    const { count } = await db.from('demandes').select('id', { count: 'exact', head: true }).eq('empreinte', qui).gte('cree_le', new Date(Date.now() - 36e5).toISOString());
    if ((count ?? 0) >= PAR_HEURE) return dire(429, { ok: false, erreur: 'trop' });
  }

  const suspecte = ligne(b.ref, 200) !== '';   // champ piège, invisible pour un visiteur
  const { error } = await db.from('demandes').insert({
    langue: ['fr', 'it', 'en'].includes(b.langue as string) ? b.langue : 'fr', profil: b.profil === 'part' ? 'part' : 'pro',
    besoins: Array.isArray(b.besoins) ? [...new Set(b.besoins.filter((x) => typeof x === 'string' && x in BESOINS))] : [],
    nom, email: email || null, telephone: telephone || null, message: texte(b.message, 5000), page: ligne(b.page, 200) || null, suspecte, empreinte: qui,
  });
  if (error) { console.error('enregistrement', error.message); return dire(500, { ok: false, erreur: 'serveur' }); }
  if (!suspecte) EdgeRuntime.waitUntil(expedier());   // le visiteur n'attend pas l'e-mail
  return dire(200, { ok: true });
});
