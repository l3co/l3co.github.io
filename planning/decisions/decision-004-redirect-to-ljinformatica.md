# Decision 004: Redirecionar o blog para ljinformatica.net

## Status

Accepted com o merge do PR que a traz.

## Context

Os 67 artigos foram migrados para https://ljinformatica.net/pt/blog/, com os mesmos slugs. O mesmo texto em dois endereços confunde leitor e buscador, e os links já compartilhados apontam para cá.

## Decision

O deploy passa a publicar só páginas de redirecionamento, geradas por `scripts/build-redirects.mjs`:

- Cada artigo leva ao mesmo artigo no site novo; Sobre leva a Sobre; o resto leva à lista do blog.
- As imagens continuam nos endereços antigos.
- O RSS passa a ter um único item, que avisa da mudança.

O código e o conteúdo do blog ficam no repositório, sem alteração.

## Consequences

- Giscus, Pagefind e dark mode saem do ar junto com o blog. Não havia comentário publicado.
- Artigo novo só é publicado em `l3co/ljinformatica`.
- Para voltar atrás, troque `npm run build:redirects` por `npm run build` no workflow e faça o deploy.
