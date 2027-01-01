-- Chaque matin : rappelle la fonction « contact » s'il reste une demande non partie (7 derniers jours), ou si aucun e-mail
-- n'est parti depuis 30 jours. Évite deux pannes silencieuses : une demande en attente du visiteur suivant, et une clé
-- Brevo désactivée après 90 jours sans usage.
create extension if not exists pg_net with schema extensions;

create function public.relance() returns void
language plpgsql security invoker set search_path = '' as $$
declare j text := gen_random_uuid()::text;
begin
  if exists (select 1 from public.demandes where not envoyee and not suspecte and cree_le > now() - interval '7 days')
    or not (exists (select 1 from public.demandes where envoyee and cree_le > now() - interval '30 days')
      or exists (select 1 from public.reglages where cle = 'controle' and maj > now() - interval '30 days')) then
    insert into public.reglages (cle, valeur) values ('jeton', j) on conflict (cle) do update set valeur = excluded.valeur, maj = now();
    perform net.http_post(
      url := 'https://kocfsefzcexnocqitawz.supabase.co/functions/v1/contact?forceFunctionRegion=eu-west-3',
      body := jsonb_build_object('jeton', j), headers := '{"content-type":"application/json"}'::jsonb, timeout_milliseconds := 20000);
  end if;
end $$;
revoke all on function public.relance() from public, anon, authenticated;

select cron.schedule('relance', '41 6 * * *', 'select public.relance()');
