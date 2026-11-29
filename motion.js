/* Original BeMeal motion, inspired by Annnimate's public previews.
   No Annnimate source is included. Keep the static page readable without this file. */
(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const running = new Map();
  const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

  function stop(element) {
    running.get(element)?.cancel();
    running.delete(element);
  }

  function play(element, frames, options = {}) {
    stop(element);
    if (reduced.matches || document.hidden || !element.animate) return;
    const animation = element.animate(frames, {
      duration: 750,
      easing: ease,
      fill: "backwards",
      ...options,
    });
    running.set(element, animation);
    animation.onfinish = () => running.delete(element);
  }

  // Text Reveal: keep the real heading and its line breaks, mask just the words.
  function revealText(heading) {
    if (reduced.matches || document.hidden) return;
    const label = heading.innerText.replace(/\s+/g, " ").trim();
    const letters = heading.matches(".hero__headline");
    const pieces = [];
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      const tokens = letters ? [...node.textContent] : node.textContent.split(/(\s+)/);
      tokens.forEach((token) => {
        if (!token.trim()) {
          fragment.append(document.createTextNode(token));
          return;
        }
        const mask = document.createElement("span");
        mask.className = "text-reveal__mask";
        mask.setAttribute("aria-hidden", "true");
        const word = document.createElement("span");
        word.className = "text-reveal__piece";
        word.textContent = token;
        mask.append(word);
        fragment.append(mask);
        pieces.push(word);
      });
      node.replaceWith(fragment);
    });
    if (heading.matches("h1, h2, h3, h4, h5, h6")) {
      heading.setAttribute("aria-label", label);
    } else {
      // Paragraphs cannot take an accessible name; retain real readable text.
      const accessibleText = document.createElement("span");
      accessibleText.className = "sr-only";
      accessibleText.textContent = label;
      heading.prepend(accessibleText);
    }
    pieces.forEach((piece, index) =>
      play(piece, [{ transform: "translateY(112%)" }, { transform: "translateY(0)" }], {
        duration: letters ? 1000 : 800,
        delay: index * (letters ? 55 : 45),
      }),
    );
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          revealText(target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    document
      .querySelectorAll(".hero__headline, .hero__tagline, .section-title, .cta__title")
      .forEach((heading) => observer.observe(heading));
  }

  // Magnetic Button: a small pull, only for a mouse. Never move a keyboard target.
  const buttons = [...document.querySelectorAll(".signup__btn:not(.waitlist-modal__done)")];
  buttons.forEach((button) => {
    let bounds;
    button.classList.add("magnetic-button");
    const reset = () => {
      bounds = null;
      button.style.removeProperty("transform");
    };
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && finePointer.matches && !reduced.matches)
        bounds = button.getBoundingClientRect();
    });
    button.addEventListener("pointermove", (event) => {
      if (!bounds || button.disabled || button.matches(":focus-visible")) return;
      const x = Math.max(-5, Math.min(5, (event.clientX - bounds.left - bounds.width / 2) * 0.1));
      const y = Math.max(-3, Math.min(3, (event.clientY - bounds.top - bounds.height / 2) * 0.12));
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
    button.addEventListener("pointerleave", reset);
    button.addEventListener("pointercancel", reset);
    button.addEventListener("focus", reset);
    reduced.addEventListener("change", reset);
    finePointer.addEventListener("change", reset);
  });

  // Process Rail: the daily ritual fills in as its steps arrive, never pinning scroll.
  const steps = [...document.querySelectorAll(".step")];
  const rail = document.querySelector(".steps");
  const reach = (index) => {
    steps.slice(0, index + 1).forEach((step) => step.classList.add("is-reached"));
  };
  if (rail && "IntersectionObserver" in window) {
    rail.classList.add("has-motion-rail");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          reach(steps.indexOf(target));
          observer.unobserve(target);
        });
      },
      { rootMargin: "0px 0px -25% 0px", threshold: 0.35 },
    );
    steps.forEach((step) => observer.observe(step));
    if (reduced.matches) reach(steps.length - 1);
  }

  // The real meal grid stays in charge of content and accessible filter state.
  // Only animate its resulting positions; never delay a filter or hide its content.
  const meals = [...document.querySelectorAll(".post[data-meal]")];
  const filters = document.querySelector(".feed__filters");
  let photoObserver;
  if ("IntersectionObserver" in window) {
    photoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting || target.hidden) return;
          photoObserver.unobserve(target);
          play(target, [
            { opacity: 0, transform: "translateY(28px)" },
            { opacity: 1, transform: "translateY(0)" },
          ], { duration: 800, delay: (meals.indexOf(target) % 3) * 65 });
        });
      },
      { threshold: 0.08 },
    );
    meals.forEach((meal) => photoObserver.observe(meal));
  }

  let filterFrame;
  filters?.addEventListener("click", (event) => {
    if (!event.target.closest("[data-filter]") || reduced.matches) return;
    cancelAnimationFrame(filterFrame);
    // Read all current (including in-flight) positions before changing anything.
    const before = new Map(
      meals.filter((meal) => !meal.hidden).map((meal) => [meal, meal.getBoundingClientRect()]),
    );
    meals.forEach((meal) => {
      photoObserver?.unobserve(meal);
      stop(meal);
    });
    filterFrame = requestAnimationFrame(() => {
      // script.js has now applied the filter. Batch the second set of reads, too.
      const after = meals.filter((meal) => !meal.hidden).map((meal) => [meal, meal.getBoundingClientRect()]);
      after.forEach(([meal, rect], index) => {
        const previous = before.get(meal);
        const x = previous ? previous.left - rect.left : 0;
        const y = previous ? previous.top - rect.top : 20;
        play(meal, [
          { opacity: previous ? 1 : 0, transform: `translate(${x}px, ${y}px)` },
          { opacity: 1, transform: "translate(0, 0)" },
        ], { duration: 500, delay: previous ? 0 : index * 40 });
      });
    });
  }, { capture: true });

  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    [...running.keys()].forEach(stop);
    reach(steps.length - 1);
    cancelAnimationFrame(filterFrame);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) [...running.keys()].forEach(stop);
  });
})();
