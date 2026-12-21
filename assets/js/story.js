const storyPanels = [...document.querySelectorAll("[data-story-panel]")];
const storyChoices = [...document.querySelectorAll("[data-choice]")];
const storyMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const supportsStoryObserver = typeof IntersectionObserver === "function";
const chapterEntrance = supportsStoryObserver ? new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    if (storyMotion.matches) continue;

    entry.target.animate(
      [{ opacity: .1, transform: "translateX(24px)" }, { opacity: 1, transform: "translateX(0)" }],
      { duration: 540, easing: "cubic-bezier(.2, .72, .26, 1)" },
    );
  }
}, { threshold: .3 }) : null;

function showStory(target, moveFocus = false) {
  const active = target?.closest("[data-story-panel]");
  const switching = active?.hidden;
  for (const panel of storyPanels) {
    panel.hidden = panel !== active;
  }

  for (const choice of storyChoices) {
    if (active && choice.hash === `#${active.id}`) {
      choice.setAttribute("aria-current", "location");
    } else {
      choice.removeAttribute("aria-current");
    }
  }

  if (!target) return;
  if (target instanceof HTMLDetailsElement) target.open = true;

  if (switching && target === active && !storyMotion.matches) {
    chapterEntrance?.observe(active.querySelector(".chapter-header .story-container"));
  }

  if (moveFocus) {
    const destination = target.querySelector("h1, h2") ?? target;
    destination.setAttribute("tabindex", "-1");
    destination.focus({ preventScroll: true });
  }

  target.scrollIntoView({ block: "start", behavior: storyMotion.matches ? "auto" : "smooth" });
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-story-link]");
  if (!link || event.defaultPrevented || event.button !== 0
    || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;

  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  showStory(target, true);
});

window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  showStory(target ?? document.getElementById("about"));
});

if (supportsStoryObserver && !storyMotion.matches) {
  document.documentElement.classList.add("story-motion");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    }
  }, { threshold: .15 });

  for (const element of document.querySelectorAll("[data-reveal]")) revealObserver.observe(element);

  const choiceStage = document.querySelector(".choice-stage");
  const choiceObserver = new IntersectionObserver(([entry]) => {
    choiceStage.classList.toggle("is-in-view", entry.intersectionRatio >= .42);
  }, { threshold: .42 });
  choiceObserver.observe(choiceStage);
}

showStory(document.getElementById(location.hash.slice(1)));
