// Gera em dist/ uma página para cada endereço do blog antigo, que leva ao
// mesmo conteúdo em ljinformatica.net. O GitHub Pages não faz redirect 301.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import matter from "gray-matter";

const OLD_SITE = "https://l3co.github.io";
const NEW_SITE = "https://ljinformatica.net/pt";
const BLOG = `${NEW_SITE}/blog/`;
const POSTS = "src/content/post";
const OUT = "dist";

const escape = text =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const page = ({ target, title, description }) => `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <link rel="canonical" href="${target}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:url" content="${target}" />
  </head>
  <body>
    <p>Este endereço mudou. Continue em <a href="${target}">${target}</a>.</p>
  </body>
</html>
`;

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>leco</title>
    <description>O blog mudou para ljinformatica.net.</description>
    <link>${BLOG}</link>
    <item>
      <title>O blog mudou de endereço</title>
      <link>${BLOG}</link>
      <guid isPermaLink="false">${OLD_SITE}/mudanca-de-endereco</guid>
      <description>Todos os artigos agora estão em ${BLOG}</description>
    </item>
  </channel>
</rss>
`;

const write = async (path, content) => {
  const file = join(OUT, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
};

const blog = {
  target: BLOG,
  title: "Blog do Leco",
  description: "O blog mudou para ljinformatica.net.",
};
const about = { ...blog, target: `${NEW_SITE}/sobre/`, title: "Sobre o Leco" };

await rm(OUT, { recursive: true, force: true });
// NOTE: outros sites podem apontar direto para as imagens dos artigos.
await cp("public", OUT, { recursive: true });

for (const path of ["", "post/", "archives/", "tags/", "search/"]) {
  await write(`${path}index.html`, page(blog));
}
await write("about/index.html", page(about));

const files = (await readdir(POSTS)).filter(file => file.endsWith(".md"));
for (const file of files) {
  const slug = file.slice(0, -".md".length);
  const { data } = matter(await readFile(join(POSTS, file), "utf8"));
  await write(
    `post/${slug}/index.html`,
    page({
      target: `${BLOG}${slug}/`,
      title: data.title,
      description: data.description,
    })
  );
}

// NOTE: atende o que não tem página própria, como cada tag e a paginação.
await write("404.html", page(blog));
await write("rss.xml", rss);
await write("robots.txt", "User-agent: *\nAllow: /\n");
