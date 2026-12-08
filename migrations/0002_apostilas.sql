create table if not exists apostilas (
  slug text primary key,
  title text not null,
  cargo text not null,
  orgao text not null,
  edital text not null,
  banca text not null,
  area text not null,
  price text not null,
  questions integer not null,
  chapters integer not null,
  simulations integer not null,
  summary text not null,
  items jsonb not null,
  hotmart_url text not null,
  published_by text,
  source text not null default 'interno',
  updated_at timestamptz not null default now()
);
