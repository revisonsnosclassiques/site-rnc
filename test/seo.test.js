const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { lireDossier } = require("../src/outils");
const root = path.join(__dirname, "..");
const base = "https://revisonsnosclassiques.org";
const build = () => execFileSync(process.execPath, ["build.js"], { cwd: root, env: {...process.env, URL: base}, encoding:"utf8" });
const read = p => fs.readFileSync(path.join(root, "dist", p), "utf8");
const unescape = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (html, name) => unescape(html.match(new RegExp('<meta (?:property|name)="' + name + '" content="([^"]*)"'))[1]);
const canonical = html => unescape(html.match(/<link rel="canonical" href="([^"]+)"/)[1]);
const jsonld = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const articles = lireDossier(path.join(root, "content/articles")).filter(a => !a.brouillon);

test("le site se construit et chaque article possède des métadonnées cohérentes", () => {
  build();
  for (const a of articles) {
    const html = read("articles/" + a.slug + "/index.html");
    const page = new URL("/articles/" + a.slug + "/",base).href;
    const image = new URL(a.image || "/images/og-defaut.jpg",base).href;
    const schema = jsonld(html);
    assert.equal(canonical(html),page,a.slug);
    assert.equal(meta(html,"og:url"),page,a.slug);
    assert.equal(meta(html,"og:image"),image,a.slug);
    assert.equal(meta(html,"twitter:image"),image,a.slug);
    assert.equal(schema.image,image,a.slug);
    assert.equal(schema.mainEntityOfPage["@id"],page,a.slug);
    assert.equal(schema.publisher.logo.url,base+"/images/logo-rnc.png");
    assert.ok(!image.includes("https://revisonsnosclassiques.orghttps://"));
    if(a.image_alt) {
      assert.equal(meta(html,"og:image:alt"),a.image_alt);
      assert.equal(meta(html,"twitter:image:alt"),a.image_alt);
      assert.equal(unescape(html.match(/<figure class="article__image"><img [^>]+ alt="([^"]*)"/)[1]),a.image_alt);
    }
    const liens = Array.isArray(a.articles_lies) ? a.articles_lies : [];
    for(const slug of liens) if (articles.some(x=>x.slug===slug)) assert.ok(html.includes('href="/articles/'+slug+'/"'));
  }
});

test("le sitemap, les canoniques et les fichiers réels concordent", () => {
  const links=[...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>unescape(x[1]));
  assert.equal(links.length,new Set(links).size);
  for(const url of links){
    const p=decodeURIComponent(new URL(url).pathname).slice(1);
    const html=read(p+"index.html");
    assert.equal(canonical(html),url);
  }
  assert.ok(links.length>=articles.length);
});

test("la une est nommée, prioritaire et les versions CSS/JS restent stables", () => {
  const html=read("index.html");
  assert.match(html, /class="une__image-lien"[^>]+aria-label="[^"]+"/);
  assert.match(html, /class="accueil-lead-photo"[^>]+fetchpriority="high" loading="eager"/);
  const version=html.match(/style\.css\?v=([a-f0-9]+)/)[1];
  build();
  assert.equal(read("index.html").match(/style\.css\?v=([a-f0-9]+)/)[1],version);
});


test("accueil final sans maquettes, six articles et formulaires cohérents", () => {
  const html=read("index.html");
  assert.equal((html.match(/class="accueil-card"/g)||[]).length,6);
  assert.ok(html.includes('id="soutenir"'));
  for(const id of ["podcast","newsletter","livre","videos"]) assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.includes('linkedin.com/company/revisons-nos-classiques/'));
  assert.ok(html.includes('logo-opus.svg'));
  assert.ok(!html.includes("/maquettes/") && !html.includes("noindex,nofollow"));
  assert.ok(!fs.existsSync(path.join(root,"dist/maquettes")));
  assert.ok(!fs.existsSync(path.join(root,"dist/breves")));
  const contact=read("partenariats/index.html");
  assert.match(contact, /name="partenariat" method="POST" action="\/partenariats\/merci\/" data-netlify="true"/);
  assert.match(html, /method="POST" action="https:\/\/[^"]+sibforms\.com/);
  assert.ok(!read("merci/index.html").includes("10 scandales"));
});


test("le soutien apparaît une fois en fin de chaque article et le menu reste accessible partout", () => {
  const cible = "https://fr.tipeee.com/revisonsnosclassiques";
  const nav = html => {
    assert.equal((html.match(/class="nav__soutien"/g) || []).length, 1);
    assert.ok(html.includes('href="' + cible + '" target="_blank" rel="noopener">Soutenir RNC</a>'));
  };
  nav(read("index.html"));
  nav(read("partenariats/index.html"));
  for (const a of articles) {
    const html = read("articles/" + a.slug + "/index.html");
    nav(html);
    assert.equal((html.match(/class="article-soutien"/g) || []).length, 1, a.slug);
    assert.ok(html.indexOf('class="article-soutien"') > html.lastIndexOf('class="prose"'), a.slug);
    assert.ok(html.indexOf('class="article-soutien"') < html.indexOf('class="article__partage-fin"'), a.slug);
    assert.ok(html.includes('href="' + cible + '" target="_blank" rel="noopener">Soutenir Révisons Nos Classiques</a>'));
    assert.ok(html.includes("À partir de 1 € par mois."));
    assert.match(html, /id="email-article" type="email" name="EMAIL"/);
  }
  assert.ok(!read("index.html").includes('class="article-soutien"'));
});

test("la manchette et les liens du menu sont accessibles sur toutes les pages", () => {
  for (const link of read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)) {
    const page = read(decodeURIComponent(new URL(unescape(link[1])).pathname.slice(1)) + "index.html");
    assert.ok(page.includes('src="/images/marque.svg"'));
    const menu = page.match(/<details class="nav__menu">([\s\S]*?)<\/details>/)[1];
    for (const href of ["/magazine/", "/actu/", "/#newsletter", "/partenariats/"]) {
      assert.ok(menu.includes('href="' + href + '"'));
    }
  }
});

test("le visuel des cartes et de la une reste indépendant de l’image de partage", () => {
  const une = articles.sort((a,b) => new Date(b.date) - new Date(a.date)).find(a => a.une) || articles[0];
  const home = read("index.html");
  if (une.image_apercu || une.image) {
    const image = unescape(home.match(/class="accueil-lead-photo" src="([^"]+)"/)[1]);
    assert.equal(image, une.image_apercu || une.image);
  }
  for (const a of articles.filter(a => a.image_apercu && a.image_apercu.startsWith("/"))) {
    assert.ok(fs.existsSync(path.join(root, "dist", decodeURIComponent(a.image_apercu))));
  }
});
