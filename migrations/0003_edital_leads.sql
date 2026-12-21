-- Captura de e-mail com opt-in ("Avise-me sobre retificações e novos editais").
-- Migration ADITIVA: só cria tabela e índice, não altera nem apaga nada existente.
-- Guarda apenas e-mail, apostila (slug), consentimento e origem. Sem nome, CPF ou telefone.
create table if not exists edital_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  slug text not null,
  consent_accepted boolean not null,
  consent_at timestamptz not null default now(),
  source text not null default 'pagina-apostila',
  created_at timestamptz not null default now(),
  constraint edital_leads_consent_chk check (consent_accepted = true)
);

create unique index if not exists edital_leads_email_slug_uidx on edital_leads (email, slug);
