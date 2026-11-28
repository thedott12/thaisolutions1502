// Keep the decorative linework still when the visitor requests reduced motion.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
let frame = 0;

function positionLinework() {
  frame = 0;
  const distance = root.scrollHeight - root.clientHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
  root.style.setProperty("--orbit-shift", (48 * progress - 24).toFixed(2) + "px");
}

function schedulePosition() {
  if (!frame) frame = requestAnimationFrame(positionLinework);
}

function setMotionPreference() {
  if (motionPreference.matches) {
    removeEventListener("scroll", schedulePosition);
    removeEventListener("resize", schedulePosition);
    cancelAnimationFrame(frame);
    frame = 0;
    root.style.setProperty("--orbit-shift", "0px");
  } else {
    addEventListener("scroll", schedulePosition, { passive: true });
    addEventListener("resize", schedulePosition);
    schedulePosition();
  }
}

motionPreference.addEventListener("change", setMotionPreference);
setMotionPreference();

const cover = document.querySelector(".top-cover");
const stack = cover.querySelector(".top-books");
const canFollow = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");

function followMouse(event) {
  if (event.pointerType !== "mouse") return;
  const bounds = stack.getBoundingClientRect();
  const axis = (point, start, size) => Math.max(-1, Math.min(1, 2 * (point - start) / size - 1));
  stack.style.setProperty("--cursor-x", axis(event.clientX, bounds.left, bounds.width));
  stack.style.setProperty("--cursor-y", axis(event.clientY, bounds.top, bounds.height));
}

function centerCards() {
  stack.style.removeProperty("--cursor-x");
  stack.style.removeProperty("--cursor-y");
}

function configureCards() {
  centerCards();
  if (canFollow.matches) {
    cover.addEventListener("pointermove", followMouse);
    cover.addEventListener("pointerleave", centerCards);
    window.addEventListener("blur", centerCards);
  } else {
    cover.removeEventListener("pointermove", followMouse);
    cover.removeEventListener("pointerleave", centerCards);
    window.removeEventListener("blur", centerCards);
  }
}

canFollow.addEventListener("change", configureCards);
configureCards();
