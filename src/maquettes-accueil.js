// Deux intentions de page d'accueil, uniquement destinées à la prévisualisation.
const { esc, brut, surligne, dateCourte } = require("./outils");
const { page, urlArticle, RUBRIQUES } = require("./gabarits");
const lienSoutien = "https://fr.tipeee.com/revisonsnosclassiques";

const lien = (href, libelle, classe = "btn btn--noir") => `<a class="${classe}" href="${esc(href)}">${libelle}</a>`;
const image = (a, classe, prioritaire = false) => a.image
  ? `<img class="${classe}" src="${esc(a.image)}" alt="" ${prioritaire ? 'fetchpriority="high" loading="eager"' : 'loading="lazy" decoding="async"'}>`
  : `<div class="${classe} mock-fallback" aria-hidden="true"><img src="/images/logo-rnc.png" alt=""></div>`;
const tag = a => `<span class="tag">${esc(a.type || "Magazine")}</span>`;
const date = a => `<time class="mock-date" datetime="${esc(a.date)}">${esc(dateCourte(a.date))}</time>`;
const articleCard = a => `<article class="mock-card">
  <a href="${urlArticle(a)}" class="mock-card-link">${image(a,"mock-card-photo")}${tag(a)}<h3>${surligne(a.title)}</h3></a>
  ${date(a)}${a.chapo ? `<p>${esc(a.chapo)}</p>` : ""}
</article>`;

function barre(mode){
  return `<div class="mock-preview-bar" aria-label="Comparaison des versions">
    <strong>MAQUETTES D’ACCUEIL 2027 · NON PUBLIÉES</strong>
    <div><a href="/maquettes/magazine/" ${mode === "magazine" ? 'aria-current="page"' : ''}>A · Magazine</a>
    <a href="/maquettes/communaute/" ${mode === "communaute" ? 'aria-current="page"' : ''}>B · Communauté</a>
    <a href="/">Accueil actuel</a></div>
  </div>`;
}
function encartSoutien() {
  return `<aside class="mock-support-aside" id="soutenir" aria-labelledby="titre-soutien">
    <span class="mock-kicker"><span class="mock-dot"></span> MÉDIA INDÉPENDANT</span>
    <h2 id="titre-soutien" class="titre-section">Soutenez le média que vous voulez voir grandir.</h2>
    <p>En soutenant Révisons Nos Classiques, vous financez des enquêtes, des dossiers, des vidéos et un podcast. Dès 1 € par mois, vous faites vivre un média engagé sur la musique classique.</p>
    <a class="btn btn--noir" href="${lienSoutien}" target="_blank" rel="noopener">Soutenir RNC sur Tipeee ↗</a>
    <p class="mock-support-note">Chaque contribution compte.</p>
  </aside>`;
}
function une(a,mode) {
  if(!a)return "";
  return `<section class="mock-section mock-une" id="a-la-une"><div class="conteneur">
    ${mode === "communaute" ? '<div class="filet-titre mock-section-heading"><h2 class="titre-section">À la une</h2><a href="/magazine/">Tout le magazine</a></div>' : '<div class="mock-rubrique"><span class="mock-kicker"><span class="mock-dot"></span> À LA UNE</span><span class="mock-date">MUSIQUE · CULTURE · SOCIÉTÉ</span></div>'}
    <div class="mock-editorial-grid">
      <article class="mock-lead"><a href="${urlArticle(a)}" aria-label="${esc(brut(a.title))}">${image(a,"mock-lead-photo",true)}</a>
        <div class="mock-lead-meta">${tag(a)}${date(a)}</div>
        <${mode === "magazine" ? "h1" : "h3"} class="mock-lead-title"><a href="${urlArticle(a)}">${surligne(a.title)}</a></${mode === "magazine" ? "h1" : "h3"}>
        ${a.chapo ? `<p class="mock-lead-chapo">${esc(a.chapo)}</p>` : ''}
        ${mode === "communaute" ? lien(urlArticle(a),"Lire l’article ↗","btn btn--contour") : ""}
      </article>
      ${encartSoutien()}
    </div>
  </div></section>`;
}
function articlesBloc(articles, mode) {
  return `<section class="mock-section mock-recent"><div class="conteneur">
    <div class="filet-titre mock-section-heading"><h2 class="titre-section">À lire maintenant</h2><a href="/magazine/">Tout le magazine ↗</a></div>
    <div class="mock-cards">${articles.slice(0,mode === "magazine" ? 6 : 3).map(articleCard).join("")}</div>
  </div></section>`;
}
function podcast(ctx,compact=false) {
  return `<section class="mock-podcast ${compact ? 'mock-podcast--compact' : ''}" id="podcast">
    ${compact ? '' : '<div class="conteneur mock-podcast-grid">'}
      <div class="mock-podcast-cover" aria-hidden="true">
        <p>RÉVISONS NOS CLASSIQUES</p><div class="mock-podcast-symbol">♪</div>
        <span>MUSIQUE<br>ET POUVOIR</span><p>LE PODCAST / 2027</p>
      </div>
      <div class="mock-podcast-copy"><span class="tag tag--jaune">${ctx.reglages.podcast.lien ? "À ÉCOUTER" : "DÈS JANVIER 2027"}</span>
        <h2 class="titre-section">La musique est une <span class="jaune">affaire politique.</span></h2>
        <p>Des histoires qui traversent les siècles et interrogent le pouvoir. Premier épisode : Lully et Louis XIV.</p>
        ${lien(ctx.reglages.podcast.lien || "#newsletter",ctx.reglages.podcast.lien ? "Écouter le podcast" : "Être prévenu du lancement","btn btn--jaune")}
      </div>
    ${compact ? '' : '</div>'}
  </section>`;
}
function newsletter() {
  return `<section class="mock-newsletter" id="newsletter"><div class="conteneur mock-newsletter-grid">
    <div><span class="mock-kicker">LA LETTRE RNC</span><h2 class="titre-section">La musique classique,<br><mark class="surligne surligne--noir">dans votre boîte mail.</mark></h2>
      <p>Les infos qui comptent, nos articles et nos points de vue. En cadeau : le guide <em>Les 10 scandales qui ont secoué la musique classique.</em></p></div>
    <div class="mock-news-form"><label for="mock-email">Votre adresse email</label><div><input id="mock-email" type="email" placeholder="prenom@exemple.fr" aria-describedby="mock-form-note"><button type="button" class="btn btn--noir" id="mock-signup">Je m’inscris</button></div><p id="mock-form-note">Gratuit. Désinscription en un clic. Formulaire de démonstration.</p></div>
  </div></section>`;
}
function univers(ctx){
  const r=ctx.reglages;
  return `<section class="mock-section" id="videos"><div class="conteneur">
    <div class="filet-titre mock-section-heading"><h2 class="titre-section">Tout l’univers RNC</h2></div>
    <div class="mock-univers-grid">
      <article class="mock-univers-livre" id="livre"><img src="/images/couverture-livre.webp" alt="49 petites histoires de la musique classique" loading="lazy"><div><span class="tag">LE LIVRE</span><h3>49 petites histoires de la musique classique</h3><p>De Boeck Supérieur · 192 pages.</p>${lien(r.livre.lien, "Découvrir le livre ↗","btn btn--contour")}</div></article>
      <article class="mock-univers-card"><span class="tag">VIDÉOS</span><h3>Le classique en vidéo</h3><p>Retrouvez les reels et prises de parole de RNC.</p>${lien(r.reseaux.instagram,"Voir les vidéos ↗","btn btn--contour")}</article>
      <article class="mock-univers-card mock-univers-opus"><span class="tag tag--jaune">OPUS</span><h3>À vous de jouer.</h3><p>Choisissez votre voie et faites carrière dans la musique classique.</p>${r.opus.lien ? lien(r.opus.lien,"Jouer à Opus ↗","btn btn--jaune") : ""}</article>
    </div>
  </div></section>
  <section class="bande-partenaires mock-partners"><div class="conteneur bande-partenaires__grille"><h2 class="titre-section">Artiste, label, festival ?</h2><div><p>Parlons de vos projets. Découvrez les collaborations avec Révisons Nos Classiques.</p>${lien("/partenariats/","Découvrir les partenariats","btn btn--noir-blanc")}</div></div></section>`;
}
function manifeste(ctx) {
  return `<section class="mock-manifeste"><div class="conteneur mock-manifeste-grid">
    <div class="mock-manifeste-copy"><span class="mock-kicker"><span class="mock-dot"></span> RNC · MÉDIA INDÉPENDANT</span>
      <h1 class="titre-geant">La musique classique<br><mark class="surligne">au cœur du débat.</mark></h1>
      <p>Actualité, histoires, enquêtes et créations. Un regard engagé sur le monde de la musique, pour les artistes et les curieux.</p>
      <div class="boutons">${lien("#a-la-une","Lire le magazine","btn btn--noir")}${lien("#newsletter","Recevoir la newsletter","btn btn--contour")}</div>
      <a class="mock-support-inline" href="#soutenir">Soutenir un média indépendant ↗</a>
    </div>${podcast(ctx,true)}</div></section>`;
}
function pageMaquette(ctx, { articles },mode) {
  const lead=articles.find(a=>a.une)||articles[0];
  const recent=articles.filter(a=>a!==lead);
  const corps= mode === "magazine"
    ? une(lead,mode)+articlesBloc(recent,mode)+podcast(ctx)+newsletter()+univers(ctx)
    : manifeste(ctx)+une(lead,mode)+newsletter()+articlesBloc(recent,mode)+univers(ctx);
  return page(ctx,{
    titre: mode === "magazine" ? "Maquette A · Magazine" : "Maquette B · Communauté",courant:"une",
    chemin: "/maquettes/"+mode+"/", classe:"maquette-accueil maquette-"+mode,
    contenu:corps
  }).replace("</head>",'<meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/css/maquettes-accueil.css"></head>')
    .replace(/<body class="[^"]+">/,(m)=>m+barre(mode))
    .replace(/href="\/#(newsletter|podcast|videos|livre)"/g,'href="#$1"')
    .replace("</body>",`<script>document.getElementById("mock-signup")?.addEventListener("click",()=>{const p=document.getElementById("mock-form-note");p.textContent="Maquette : aucun email envoyé.";p.setAttribute("role","status");});</script></body>`);
}
module.exports={pageMaquette};
