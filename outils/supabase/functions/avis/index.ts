// Note et nombre d'avis de la fiche Google du studio, lus en direct (Places API). Le visiteur ne contacte jamais Google.
// Google interdit de conserver la note : seul l'identifiant de la fiche est gardé. 30 appels par jour au plus, pour rester
// dans l'offre gratuite ; au-delà, ou sans clé, la réponse est vide et la page garde sa mention écrite en dur.
// Secrets : GOOGLE_PLACES_KEY (obligatoire), GOOGLE_PLACE_ID (facultatif, sinon la fiche est cherchée par son nom).
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINES = ['https://mtx-developpement.fr', 'https://www.mtx-developpement.fr', 'http://127.0.0.1:8765'];
const RECHERCHE = 'MTX Studio Menton';
const PAR_JOUR = 30;
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

async function google(chemin: string, champs: string, corps?: unknown) {
  const r = await fetch(`https://places.googleapis.com/v1/${chemin}`, {
    method: corps ? 'POST' : 'GET', signal: AbortSignal.timeout(6000),
    headers: { 'X-Goog-Api-Key': Deno.env.get('GOOGLE_PLACES_KEY')!, 'X-Goog-FieldMask': champs, 'content-type': 'application/json' },
    ...(corps ? { body: JSON.stringify(corps) } : {}),
  });
  if (!r.ok) throw new Error(`Google ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function fiche(): Promise<string | null> {
  const fixe = Deno.env.get('GOOGLE_PLACE_ID');
  if (fixe) return fixe;
  const { data } = await db.from('reglages').select('valeur').eq('cle', 'place_id').maybeSingle();
  if (data) return data.valeur;
  const { places = [] } = await google('places:searchText', 'places.id,places.displayName', { textQuery: RECHERCHE, languageCode: 'fr', regionCode: 'FR' });
  const p = places.find((x: { displayName?: { text?: string } }) => /\bmtx\b/i.test(x.displayName?.text ?? ''));   // jamais la fiche d'un autre
  if (!p) return null;
  await db.from('reglages').upsert({ cle: 'place_id', valeur: p.id, maj: new Date().toISOString() });
  return p.id;
}

Deno.serve(async (req) => {
  const origine = req.headers.get('origin') ?? '';
  const entetes = { 'access-control-allow-origin': ORIGINES.includes(origine) ? origine : ORIGINES[0], vary: 'origin', 'cache-control': 'no-store', 'content-type': 'application/json' };
  const dire = (o: unknown) => new Response(JSON.stringify(o), { headers: entetes });
  if (req.method !== 'GET') return new Response(null, { status: 405, headers: entetes });
  try {
    const { data: libre } = await db.rpc('jeton_google', { plafond: PAR_JOUR });
    if (!libre || !Deno.env.get('GOOGLE_PLACES_KEY')) return dire({});
    const id = await fiche();
    if (!id) return dire({});
    const p = await google(`places/${encodeURIComponent(id)}`, 'rating,userRatingCount,googleMapsUri');
    return dire(p.rating && p.userRatingCount ? { note: p.rating, nombre: p.userRatingCount, lien: p.googleMapsUri } : {});
  } catch (e) { console.error(String(e)); return dire({}); }
});
