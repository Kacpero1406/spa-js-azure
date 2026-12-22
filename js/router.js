export function parseRoute(search, pages, fallback) {
  const page = new URLSearchParams(search).get("strona");
  return Object.hasOwn(pages, page ?? "") ? page : page === null ? fallback : null;
}

export function createRouter({ pages, fallback, outlet, onChange, missing }) {
  let leave = null;

  function render() {
    leave?.();
    const name = parseRoute(location.search, pages, fallback);
    const page = name === null ? missing : pages[name];
    document.title = `${page.title} · Baza wiedzy o cyberbezpieczeństwie`;
    outlet.replaceChildren();
    leave = page.render(outlet) ?? null;
    onChange(name);
  }

  function go(name) {
    const url = new URL(location.href);
    url.search = name === fallback ? "" : `?strona=${name}`;
    url.hash = "";
    if (url.href !== location.href) history.pushState(null, "", url);
    render();
    scrollTo(0, 0);
    outlet.focus({ preventScroll: true });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-page]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    go(link.dataset.page);
  });
  addEventListener("popstate", render);
  render();
  return { go };
}
