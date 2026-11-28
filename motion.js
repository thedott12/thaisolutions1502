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

// Keep the final values in the HTML. Only replace the digits during their first entrance.
function rollNumber(figure) {
  const original = figure.textContent;
  const [, prefix, digits, suffix] = original.match(/^(\D*)(\d+)(\D*)$/);
  const end = Number(digits);
  const step = end > 1000 ? 200 : end > 50 ? 5 : 2;
  const window = document.createElement("span");
  window.className = "count-window";
  const width = document.createElement("span");
  width.className = "count-width";
  width.textContent = digits;
  const track = document.createElement("span");
  track.className = "count-track";
  const values = [];
  for (let value = 0; value < end; value += step) values.push(value);
  values.push(end);
  for (const value of values) {
    const row = document.createElement("span");
    row.textContent = value;
    track.append(row);
  }
  window.append(width, track);
  figure.replaceChildren(prefix, window, suffix);
  const animation = track.animate([
    { transform: "translateY(0)" },
    { transform: "translateY(-" + (values.length - 1) + "em)" }
  ], { duration: 1500, easing: "cubic-bezier(.35,.06,.17,1)", fill: "forwards" });
  const restore = () => figure.replaceChildren(original);
  animation.onfinish = animation.oncancel = restore;
}

const revealTargets = "h1,h2,h3,h4,p,dt,dd,summary,address,figcaption,.course-rate,.end-footer-grid li";
const entrances = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    entrances.unobserve(target);
    if (motionPreference.matches) continue;
    if (target.matches(".top-fact-figure")) {
      rollNumber(target);
    } else {
      target.animate([
        { opacity: .12, translate: "0 10px" },
        { opacity: 1, translate: "0 0" }
      ], { duration: 520, easing: "cubic-bezier(.2,.7,.25,1)" });
    }
  }
}, { threshold: 0 });

for (const element of document.querySelectorAll(revealTargets)) {
  if (!element.closest('[aria-hidden="true"]') || element.matches(".top-fact-figure")) {
    entrances.observe(element);
  }
}
motionPreference.addEventListener("change", () => {
  if (motionPreference.matches) {
    document.getAnimations().filter(animation => animation instanceof Animation &&
      animation.effect?.target?.matches(revealTargets + ",.count-track")
    ).forEach(animation => animation.finish());
  }
});
