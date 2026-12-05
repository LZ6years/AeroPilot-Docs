const menu = document.querySelector(".sidebar details");
const narrow = matchMedia("(max-width: 750px)");
const resizeMenu = () => { menu.open = !narrow.matches; };
resizeMenu();
narrow.addEventListener("change", resizeMenu);
const sections = [...document.querySelectorAll(".outline a")].map(link => ({
  link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1)))
})).filter(section => section.heading);
function highlightSection() {
  const current = sections.filter(section => section.heading.getBoundingClientRect().top <= 115).pop() || sections[0];
  for (const section of sections) {
    if (section === current) section.link.setAttribute("aria-current", "location");
    else section.link.removeAttribute("aria-current");
  }
}
highlightSection();
addEventListener("scroll", highlightSection, {passive:true});
document.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.querySelector("#doc-search").focus();
  }
});
for (const code of document.querySelectorAll("article pre > code")) {
  const pre = code.parentElement;
  const bar = document.createElement("div");
  bar.className = "code-bar";
  const lang = [...code.classList].find(name => name.startsWith("language-"))?.slice(9);
  bar.append(lang === "powershell" ? "PowerShell" : lang || "代码");
  const copy = document.createElement("button");
  copy.textContent = "复制";
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(code.textContent); copy.textContent = "已复制"; }
    catch { copy.textContent = "请手动复制"; }
  };
  bar.append(copy);
  pre.prepend(bar);
}
