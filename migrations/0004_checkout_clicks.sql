-- Cliques no botão "Comprar" (ida ao checkout da Hotmart).
-- Migration ADITIVA: só cria tabela e índices. Sem dados pessoais: sem e-mail, IP, cookie ou identificador de visitante.
-- O referrer é guardado só como origem + caminho (sem query string).
create table if not exists checkout_clicks (
  id uuid primary key default gen_random_uuid(),
  clicked_at timestamptz not null default now(),
  cargo text not null,
  path text,
  posicao text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  referrer text
);

create index if not exists checkout_clicks_clicked_at_idx on checkout_clicks (clicked_at desc);
