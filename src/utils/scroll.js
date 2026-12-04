export function scrollBehavior() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export function scrollIntoViewSmooth(element, block = "start") {
  element?.scrollIntoView({ behavior: scrollBehavior(), block });
}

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
