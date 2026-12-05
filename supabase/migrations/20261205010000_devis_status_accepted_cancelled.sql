-- Ajoute les statuts « accepted » (Accepté) et « cancelled » (Annulé)
-- aux demandes de devis. Idempotent.
alter table public.devis_requests
  drop constraint if exists devis_requests_status_check;

alter table public.devis_requests
  add constraint devis_requests_status_check check (status in (
    'new', 'in_review', 'completed', 'accepted', 'cancelled', 'archived'));
