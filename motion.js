/* Original BeMeal motion inspired by Annnimate's public previews.
   Product interactions lead; copy and controls stay readable and stationary. */
(function () {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const running = new Map();
  const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

  function stop(element) {
    running.get(element)?.cancel();
    running.delete(element);
  }

  function play(element, frames, options = {}) {
    stop(element);
    if (!element || reduced.matches || document.hidden || !element.animate)
      return;
    const animation = element.animate(frames, {
      duration: 650,
      easing: ease,
      fill: "backwards",
      ...options,
    });
    running.set(element, animation);
    animation.onfinish = () => running.delete(element);
  }

  play(
    document.querySelector(".hero__copy"),
    [
      { opacity: 0.5, transform: "translateY(14px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 900 },
  );

  const steps = [...document.querySelectorAll(".step")];
  const reach = (index) =>
    steps
      .slice(0, index + 1)
      .forEach((step) => step.classList.add("is-reached"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          reach(steps.indexOf(target));
          observer.unobserve(target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.25 },
    );
    steps.forEach((step) => observer.observe(step));
  }
  if (reduced.matches) reach(steps.length - 1);

  const meals = [...document.querySelectorAll(".post[data-meal]")];
  const filters = document.querySelector(".feed__filters");
  let filterFrame;
  filters?.addEventListener(
    "click",
    (event) => {
      if (!event.target.closest("[data-filter]") || reduced.matches) return;
      cancelAnimationFrame(filterFrame);
      const before = new Map(
        meals
          .filter((meal) => !meal.hidden)
          .map((meal) => [meal, meal.getBoundingClientRect()]),
      );
      meals.forEach(stop);
      filterFrame = requestAnimationFrame(() => {
        const after = meals
          .filter((meal) => !meal.hidden)
          .map((meal) => [meal, meal.getBoundingClientRect()]);
        after.forEach(([meal, rect], index) => {
          const previous = before.get(meal);
          const x = previous ? previous.left - rect.left : 0;
          const y = previous ? previous.top - rect.top : 12;
          play(
            meal,
            [
              {
                opacity: previous ? 1 : 0,
                transform: "translate(" + x + "px, " + y + "px)",
              },
              { opacity: 1, transform: "translate(0, 0)" },
            ],
            { duration: 450, delay: previous ? 0 : index * 35 },
          );
        });
      });
    },
    { capture: true },
  );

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
