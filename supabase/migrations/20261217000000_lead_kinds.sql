-- France Courtier — Phase 3 de la prospection : nouveaux types de prises de contact.
--
-- contact_messages accueille désormais trois sortes de demandes :
--   • contact    : formulaire de la page Contact (existant) ;
--   • simulation : « Recevoir ma simulation / être rappelé » depuis le simulateur ;
--   • partenaire : candidature d'un professionnel sur /partenaires.
-- `details` garde les informations propres à chaque sorte (résultat de la
-- simulation, société / profession / ville du partenaire).
-- Idempotent.

alter table public.contact_messages
  add column if not exists kind           text not null default 'contact',
  add column if not exists details        jsonb,
  add column if not exists accept_privacy boolean not null default false;

-- Doit correspondre à CONTACT_KINDS (src/types/contact.ts).
alter table public.contact_messages drop constraint if exists contact_messages_kind_check;
alter table public.contact_messages add constraint contact_messages_kind_check
  check (kind in ('contact', 'simulation', 'partenaire'));

alter table public.contact_messages drop constraint if exists contact_messages_details_check;
alter table public.contact_messages add constraint contact_messages_details_check
  check (details is null or pg_column_size(details) <= 8192);

create index if not exists contact_messages_kind_idx on public.contact_messages (kind);

-- Recherche des demandes envoyées par les liens des partenaires
-- (?utm_medium=partenaire&utm_source=<code du partenaire>).
create index if not exists devis_requests_partner_idx
  on public.devis_requests (utm_source) where utm_medium = 'partenaire';
