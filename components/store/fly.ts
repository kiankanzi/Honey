/**
 * Sends a picture of what was just added to the cart button, so it's clear where it went.
 * Purely a hint: nothing waits for it, and it's skipped when less motion is asked for.
 */
export function flyToCart(from: HTMLElement | null | undefined, image: string) {
  if (!from || !image || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const source = from.querySelector<HTMLImageElement>("img[data-flies]") ?? from.querySelector("img");
  const target = [...document.querySelectorAll<HTMLElement>("[data-cart-button]")].find((el) => el.offsetParent);
  if (!source || !target) return;
  const a = source.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || a.bottom < 0 || a.top > innerHeight) return;

  const ghost = source.cloneNode() as HTMLImageElement;
  ghost.removeAttribute("class");
  ghost.alt = "";
  ghost.setAttribute("aria-hidden", "true");
  const width = Math.min(a.width, 180);
  const height = width * (a.height / a.width);
  const x = a.left + (a.width - width) / 2;
  const y = a.top + (a.height - height) / 2;
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`,
    objectFit: source.dataset.flies !== undefined ? "contain" : "cover",
    borderRadius: source.dataset.flies !== undefined ? "0" : "16px",
    zIndex: "70",
    pointerEvents: "none",
    viewTransitionName: "none",
  });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (x + width / 2);
  const dy = b.top + b.height / 2 - (y + height / 2);
  ghost
    .animate(
      [
        { transform: "none", opacity: 1, easing: "cubic-bezier(0.3, 0, 0.6, 1)" },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.75 - 40}px) scale(0.55)`, opacity: 1, offset: 0.55, easing: "cubic-bezier(0.3, 0, 0.5, 1)" },
        { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.2 },
      ],
      { duration: 560 },
    )
    .finished.finally(() => ghost.remove());
}
