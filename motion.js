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

const header = document.querySelector(".top-masthead");
let pointerFrame = 0;
let pointerX = 0;
let pointerY = 0;
let overIntro = false;

function moveLayers() {
  pointerFrame = 0;
  root.style.setProperty("--ribbon-x", (24 * (pointerX / innerWidth - .5)) + "px");
  root.style.setProperty("--ribbon-y", (32 * (pointerY / innerHeight - .5)) + "px");

  if (!overIntro) {
    stack.style.removeProperty("--cursor-x");
    stack.style.removeProperty("--cursor-y");
    return;
  }

  const bounds = stack.getBoundingClientRect();
  const radius = Math.max(100, bounds.width / 2);
  const dx = (pointerX - bounds.left - bounds.width / 2) / radius;
  const dy = (pointerY - bounds.top - bounds.height / 2) / radius;
  // Peaks one radius from the centre, then gradually returns towards rest.
  const gain = 2 / (1 + dx * dx + dy * dy);
  stack.style.setProperty("--cursor-x", dx * gain);
  stack.style.setProperty("--cursor-y", dy * gain);
}

function followMouse(event) {
  if (event.pointerType !== "mouse") return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  overIntro = cover.contains(event.target) || header.contains(event.target);
  if (!pointerFrame) pointerFrame = requestAnimationFrame(moveLayers);
}

function restLayers() {
  cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  root.style.removeProperty("--ribbon-x");
  root.style.removeProperty("--ribbon-y");
  stack.style.removeProperty("--cursor-x");
  stack.style.removeProperty("--cursor-y");
}

function configurePointerMotion() {
  restLayers();
  if (canFollow.matches) {
    document.addEventListener("pointermove", followMouse, { passive: true });
    root.addEventListener("pointerleave", restLayers);
    window.addEventListener("blur", restLayers);
  } else {
    document.removeEventListener("pointermove", followMouse);
    root.removeEventListener("pointerleave", restLayers);
    window.removeEventListener("blur", restLayers);
  }
}

canFollow.addEventListener("change", configurePointerMotion);
configurePointerMotion();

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
