import { lazy, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import useReducedMotion from "./useReducedMotion.js";
import useVisibleReady from "./useVisibleReady.js";
import OptionalVisual from "./components/OptionalVisual.jsx";

const InfiniteSpiral = lazy(() => import("./components/InfiniteSpiral.jsx"));
const target = document.getElementById("meal-spiral");
const MEAL_IMAGES = [9, 6, 8, 1, 2, 3, 4, 5, 7, 10, 11].map((number) => ({
  src: `assets/feed-${String(number).padStart(2, "0")}.jpg`,
  alt: "", // Decorative: the labelled meal gallery follows this section.
}));

function StillMeals() {
  return (
    <div className="spiral-fallback" aria-hidden="true">
      {MEAL_IMAGES.slice(0, 3).map((image) => (
        <img key={image.src} {...image} width="160" height="210" loading="lazy" />
      ))}
    </div>
  );
}

function SpiralPreview() {
  const reducedMotion = useReducedMotion();
  const ready = useVisibleReady(target, !reducedMotion);
  const [paused, setPaused] = useState(false);
  return (
    <OptionalVisual fallback={<StillMeals />}>
      {ready && !reducedMotion ? (
        <Suspense fallback={<StillMeals />}>
          <div className="spiral__scene" aria-hidden="true">
            <InfiniteSpiral
              items={MEAL_IMAGES}
              speed={0.3}
              radius={175}
              cardWidth={130}
              cardHeight={165}
              verticalSpacing={57}
              cardsPerTurn={7}
              cardRadius={12}
              centerScale={1.05}
              edgeBlur={0}
              edgeFade={0.4}
              pauseOnHover={false}
              paused={paused}
            />
          </div>
          <button
            type="button"
            className="spiral__pause glass-surface"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Play meal spiral" : "Pause meal spiral"}
            aria-pressed={paused}
          >
            {paused ? "Play" : "Pause"}
          </button>
        </Suspense>
      ) : <StillMeals />}
    </OptionalVisual>
  );
}

if (target) createRoot(target).render(<SpiralPreview />);
