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
