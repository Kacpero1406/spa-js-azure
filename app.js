import { MISSING, PAGES } from "./js/pages.js";
import { createRouter } from "./js/router.js";
import { $, read, write } from "./ui.js";

const links = [...document.querySelectorAll("nav a[data-page]")];
const system = matchMedia("(prefers-color-scheme: dark)");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "Jasny motyw" : "Ciemny motyw";
}

setTheme(["dark", "light"].includes(read("theme")) ? read("theme") : system.matches ? "dark" : "light");
$("theme").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  write("theme", theme);
});
createRouter({
  pages: PAGES, fallback: "start", missing: MISSING, outlet: $("outlet"),
  onChange: (name) => links.forEach((link) => (link.dataset.page === name ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current")))
});
