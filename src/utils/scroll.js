export function scrollBehavior() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export function scrollIntoViewSmooth(element, block = "start") {
  element?.scrollIntoView({ behavior: scrollBehavior(), block });
}

// Al recargar con la página ya bajada, el navegador restaura el scroll y
// el subtítulo del inicio puede quedar a medias bajo el encabezado fijo:
// en ese caso se baja lo justo para que quede entero debajo de él.
export function clearStickyHeaderOverlap() {
  const intro = document.querySelector(".home-intro");
  const header = document.querySelector(".site-header");
  if (!intro || !header) return;
  const headerBottom = header.getBoundingClientRect().bottom;
  const rect = intro.getBoundingClientRect();
  if (rect.top < headerBottom && rect.bottom > headerBottom) {
    window.scrollTo({
      top: Math.max(window.scrollY + rect.top - headerBottom - 8, 0),
      behavior: "auto",
    });
  }
}
