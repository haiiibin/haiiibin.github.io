// Choose the reading view before the article is painted.
if(new URLSearchParams(location.search).get("view")==="professional"){
  document.documentElement.classList.add("professional");
  document.querySelectorAll("link[data-island]").forEach(link=>link.remove());
  const css=document.createElement("link");
  css.rel="stylesheet";css.href=document.currentScript.dataset.profileCss || "/professional.css";
  document.head.append(css);
}
