// Accueil Magazine 2027, administrable depuis content/accueil.json.
const { esc, brut, surligne, dateCourte, enLigne } = require("./outils");
const { page, formNewsletter, urlArticle } = require("./gabarits");
const lienSoutien = "https://fr.tipeee.com/revisonsnosclassiques";
const texte = (ctx, bloc, champ, defaut="") => {
  const v=ctx.accueil?.[bloc]?.[champ];
  return typeof v==="string" && v.trim() ? v : defaut;
};
const enrichi = (ctx, valeur) => enLigne(String(valeur).replace(/\{(abonnes|facebook|youtube|vues|jeunes|date|periode_vues)\}/g,(m,c)=>ctx.reglages.stats[c]||""));
const titre = (ctx,bloc,champ,defaut) => surligne(texte(ctx,bloc,champ,defaut));

const lien = (href, libelle, classe = "btn btn--noir") => `<a class="${classe}" href="${esc(href)}">${libelle}</a>`;
const image = (a, classe, prioritaire = false) => a.image
  ? `<img class="${classe}" src="${esc(a.image)}" alt="" data-image-repli ${prioritaire ? 'fetchpriority="high" loading="eager"' : 'loading="lazy" decoding="async"'}>`
  : `<div class="${classe} accueil-fallback" aria-hidden="true"><img src="/images/logo-rnc.png" alt=""></div>`;
const tag = a => `<span class="tag">${esc(a.type || "Magazine")}</span>`;
const date = a => `<time class="accueil-date" datetime="${esc(a.date)}">${esc(dateCourte(a.date))}</time>`;
const articleCard = a => `<article class="accueil-card">
  <a href="${urlArticle(a)}" class="accueil-card-link">${image(a,"accueil-card-photo")}${tag(a)}<h3>${surligne(a.title)}</h3></a>
  ${date(a)}${a.chapo ? `<p>${esc(a.chapo)}</p>` : ""}
</article>`;

function encartSoutien(ctx) {
  return `<aside class="accueil-support-aside" id="soutenir" aria-labelledby="titre-soutien">
    <span class="accueil-kicker"><span class="accueil-dot"></span> MÉDIA INDÉPENDANT</span>
    <h2 id="titre-soutien" class="titre-section">${titre(ctx,"soutien","titre","Soutenez le média que vous voulez voir grandir.")}</h2>
    <p>${enrichi(ctx,texte(ctx,"soutien","texte","En soutenant Révisons Nos Classiques, vous financez des enquêtes, des dossiers, des vidéos et un podcast. Dès 1 € par mois, vous faites vivre un média engagé sur la musique classique."))}</p>
    <a class="btn btn--noir" href="${esc(texte(ctx,"soutien","lien",lienSoutien))}" target="_blank" rel="noopener">Soutenir RNC sur Tipeee ↗</a>
    <p class="accueil-support-note">Chaque contribution compte.</p>
  </aside>`;
}
function une(ctx,a) {
  if(!a)return `<section class="section"><div class="conteneur"><h1 class="titre-geant">Révisons Nos Classiques</h1></div></section>`;
  return `<section class="accueil-section accueil-une" id="a-la-une"><div class="conteneur">
    <div class="accueil-rubrique"><span class="accueil-kicker"><span class="accueil-dot"></span> À LA UNE</span><span class="accueil-date">MUSIQUE · CULTURE · SOCIÉTÉ</span></div>
    <div class="accueil-editorial-grid">
      <article class="accueil-lead"><a class="une__image-lien" href="${urlArticle(a)}" aria-label="${esc(brut(a.title))}">${image(a,"accueil-lead-photo",true)}</a>
        <div class="accueil-lead-meta">${tag(a)}${date(a)}</div>
        <h1 class="accueil-lead-title"><a href="${urlArticle(a)}">${surligne(a.title)}</a></h1>
        ${a.chapo ? `<p class="accueil-lead-chapo">${esc(a.chapo)}</p>` : ''}
      </article>
      ${encartSoutien(ctx)}
    </div>
  </div></section>`;
}
function articlesBloc(ctx, articles) {
  return `<section class="accueil-section accueil-recent"><div class="conteneur">
    <div class="filet-titre accueil-section-heading"><h2 class="titre-section">${titre(ctx,"a_lire","titre","À lire maintenant")}</h2><a href="/magazine/">Tout le magazine ↗</a></div>
    <div class="accueil-cards">${articles.slice(0,6).map(articleCard).join("")}</div>
  </div></section>`;
}
function podcast(ctx) {
  return `<section class="accueil-podcast" id="podcast">
    <div class="conteneur accueil-podcast-grid">
      <div class="accueil-podcast-cover" aria-hidden="true">
        <p class="accueil-podcast-brand">RÉVISONS NOS CLASSIQUES</p>
        <div class="accueil-podcast-visual"><span class="accueil-podcast-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="accueil-podcast-kicker">LE PODCAST</span></div>
        <strong class="accueil-podcast-cover-title">MUSIQUE<br>&amp; POUVOIR</strong>
        <p class="accueil-podcast-cover-bottom">UNE SÉRIE RNC <span>2027</span></p>
      </div>
      <div class="accueil-podcast-copy"><span class="tag tag--jaune">${ctx.reglages.podcast.lien ? "À ÉCOUTER" : "DÈS JANVIER 2027"}</span>
        <h2 class="titre-section">${esc(texte(ctx,"podcast",ctx.reglages.podcast.lien?"titre_en_ligne":"titre","La musique est une ==affaire politique.==")).replace(/==(.+?)==/g,'<span class="jaune">$1</span>')}</h2>
        <p>${enrichi(ctx,texte(ctx,"podcast","texte","Des histoires qui traversent les siècles et interrogent le pouvoir.")).replace(/\n/g,"<br>")}<br>${enrichi(ctx,texte(ctx,"podcast","episode","Premier épisode : Lully et Louis XIV."))}</p>
        ${lien(ctx.reglages.podcast.lien || "#newsletter",ctx.reglages.podcast.lien ? "Écouter le podcast" : "Être prévenu du lancement","btn btn--jaune")}
      </div>
    </div>
  </section>`;
}
function newsletter(ctx) {
  return `<section class="accueil-newsletter" id="newsletter"><div class="conteneur accueil-newsletter-grid">
    <div><span class="accueil-kicker">LA LETTRE RNC</span><h2 class="titre-section">${titre(ctx,"newsletter","titre","La musique classique, dans votre boîte mail.").replace(", ",",<br>")}</h2>
      <p>${enrichi(ctx,texte(ctx,"newsletter","texte","Les infos qui comptent, nos articles et nos points de vue, directement dans votre boîte mail."))}</p></div>
    <div class="accueil-news-form">${formNewsletter(ctx, { id: "email-accueil", variante: "clair", bouton: esc(texte(ctx,"newsletter","bouton","Je m’inscris")), note: true })}</div>
  </div></section>`;
}
function univers(ctx,videos){
  const r=ctx.reglages;
  return `<section class="accueil-section" id="videos"><div class="conteneur">
    <div class="filet-titre accueil-section-heading"><h2 class="titre-section">Tout l’univers RNC</h2></div>
    <div class="accueil-univers-grid">
      <article class="accueil-univers-livre" id="livre"><img src="/images/couverture-livre.webp" alt="49 petites histoires de la musique classique" loading="lazy"><div><span class="tag">LE LIVRE</span><h3>${titre(ctx,"livre","titre","49 petites histoires de la musique classique")}</h3><p>${enrichi(ctx,texte(ctx,"livre","infos","De Boeck Supérieur · 192 pages."))}</p>${r.livre.lien ? `<a class="btn btn--contour" href="${esc(r.livre.lien)}" rel="noopener sponsored" target="_blank">${esc(texte(ctx,"livre","bouton","Découvrir le livre ↗"))}</a><p class="livre__mention" style="font-size:11px;margin-bottom:0">Lien affilié, sans surcoût pour vous.</p>` : ""}</div></article>
      <article class="accueil-univers-card"><span class="tag">VIDÉOS</span><h3>${titre(ctx,"videos","titre","Le classique en vidéo")}</h3><p>${enrichi(ctx,texte(ctx,"videos","texte","Retrouvez les reels et prises de parole de RNC."))}</p>${r.reseaux.instagram ? lien(r.reseaux.instagram,"Voir les vidéos ↗","btn btn--contour") : ""}</article>
      <article class="accueil-univers-card accueil-univers-opus"><img class="accueil-opus-logo" src="/images/logo-opus.svg" alt="Opus, le jeu" width="480" height="270" loading="lazy"><span class="tag tag--jaune">OPUS</span><h3>${titre(ctx,"opus","titre","À vous de jouer.")}</h3><p>${enrichi(ctx,texte(ctx,"opus","texte","Choisissez votre voie et faites carrière dans la musique classique."))}</p>${r.opus.lien ? lien(r.opus.lien,"Jouer à Opus ↗","btn btn--jaune") : ""}</article>
    </div>
    ${videos.length ? `<div class="videos__grille" style="margin-top:24px">${videos.slice(0,8).map(v=>`<a class="video" href="${esc(v.lien)}" target="_blank" rel="noopener">${v.miniature?`<img src="${esc(v.miniature)}" alt="" loading="lazy">`:""}<span class="video__lecture" aria-hidden="true">▶</span><span class="video__texte"><span class="video__titre">${esc(v.titre)}</span>${v.duree?`<span class="video__duree">${esc(v.duree)}</span>`:""}</span></a>`).join("")}</div>` : ""}
  </div></section>`;
}
function partenaires(ctx) {
  return `<section class="bande-partenaires accueil-partners"><div class="conteneur bande-partenaires__grille"><h2 class="titre-section">${titre(ctx,"partenaires","titre","Artiste, label, festival ?")}</h2><div><p>${texte(ctx,"partenaires","texte","Parlons de vos projets.\nDécouvrez les collaborations avec Révisons Nos Classiques.").split(/\r?\n/).map(ligne=>enrichi(ctx,ligne)).join("<br>")}</p>${lien("/partenariats/",esc(texte(ctx,"partenaires","bouton","Découvrir les partenariats")),"btn btn--noir-blanc")}</div></div></section>`;
}
function pageAccueilMagazine(ctx, { articles, videos=[] }) {
  const lead=articles.find(a=>a.une)||articles[0];
  const recent=articles.filter(a=>a!==lead);
  const blocs={a_lire:()=>articlesBloc(ctx,recent), podcast:()=>podcast(ctx), newsletter:()=>newsletter(ctx), univers:()=>univers(ctx,videos), partenaires:()=>partenaires(ctx)};
  const ordre=Array.isArray(ctx.accueil?.ordre)?ctx.accueil.ordre:["a_lire","podcast","newsletter","univers","partenaires"];
  const corps=une(ctx,lead)+[...new Set(ordre)].filter(k=>blocs[k]).map(k=>blocs[k]()).join("");
  const jsonld=JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:ctx.reglages.site.nom,url:ctx.url+"/"}).replace(/</g,"\\u003c");
  return page(ctx,{courant:"une",chemin:"/",classe:"accueil-magazine",identite:true,jsonld,contenu:corps})
    .replace("</head>",`<link rel="stylesheet" href="/css/accueil-magazine.css?v=${ctx.version}"></head>`);
}
module.exports={pageAccueilMagazine};
