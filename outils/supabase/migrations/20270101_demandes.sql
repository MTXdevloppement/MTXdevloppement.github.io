-- Demandes reçues par le formulaire du site, et réglages de la note Google (projet Supabase « mtx-site », Paris).
-- Aucune politique RLS : seules les fonctions serveur (clé de service) lisent et écrivent ces tables.
create table public.demandes (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  langue text not null default 'fr' check (langue in ('fr', 'it', 'en')),
  profil text not null default 'pro' check (profil in ('pro', 'part')),
  besoins text[] not null default '{}',
  nom text not null check (char_length(nom) between 1 and 120),
  email text check (char_length(email) <= 200),
  telephone text check (char_length(telephone) <= 40),
  message text not null default '' check (char_length(message) <= 5000),
  page text check (char_length(page) <= 200),
  suspecte boolean not null default false,
  envoyee boolean not null default false,
  erreur text,
  empreinte text,
  constraint joignable check (email is not null or telephone is not null)
);
comment on table public.demandes is 'Demandes du formulaire de mtx-developpement.fr. Effacées 3 ans après réception.';
comment on column public.demandes.suspecte is 'Champ piège rempli : sans doute un robot. Gardée, mais pas envoyée par e-mail.';
comment on column public.demandes.empreinte is 'Empreinte chiffrée de l’adresse IP (anti-abus), effacée après 24 h.';
create index demandes_cree_le on public.demandes (cree_le desc);
create index demandes_empreinte on public.demandes (empreinte, cree_le) where empreinte is not null;

create table public.reglages (cle text primary key, valeur text not null, maj timestamptz not null default now());
comment on table public.reglages is 'place_id de la fiche Google et compteur quotidien des appels à Google.';

alter table public.demandes enable row level security;
alter table public.reglages enable row level security;
revoke all on public.demandes, public.reglages from anon, authenticated;
grant select, insert, update, delete on public.demandes, public.reglages to service_role;

-- Un appel à Google de plus aujourd'hui ? Vrai tant que le plafond du jour n'est pas atteint (reste dans l'offre gratuite).
create function public.jeton_google(plafond int) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare n int; c text := 'google_' || to_char(now() at time zone 'Europe/Paris', 'YYYY-MM-DD');
begin
  insert into public.reglages as r (cle, valeur) values (c, '1')
    on conflict (cle) do update set valeur = (r.valeur::int + 1)::text, maj = now()
    returning valeur::int into n;
  if n = 1 then delete from public.reglages where cle like 'google\_%' and cle <> c; end if;
  return n <= plafond;
end $$;

-- Ménage : adresses IP chiffrées après 24 h, demandes après 3 ans (durées annoncées dans la page Confidentialité).
create function public.menage() returns void
language sql security invoker set search_path = '' as $$
  update public.demandes set empreinte = null where empreinte is not null and cree_le < now() - interval '24 hours';
  delete from public.demandes where cree_le < now() - interval '3 years';
$$;
revoke all on function public.jeton_google(int), public.menage() from public, anon, authenticated;
grant execute on function public.jeton_google(int), public.menage() to service_role;

-- Tous les jours à 3 h 17, même sans nouvelle demande.
create extension if not exists pg_cron;
select cron.schedule('menage', '17 3 * * *', 'select public.menage()');
