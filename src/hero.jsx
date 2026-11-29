import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import useReducedMotion from "./useReducedMotion.js";
import Stack from "./components/Stack.jsx";
import BlurText from "./components/BlurText.jsx";
import "./hero.css";

const MEALS = [
  {
    name: "Breakfast",
    time: "09:02",
    image: "assets/feed-09.jpg",
    alt: "Eggs, salad and waffle toast at breakfast",
  },
  {
    name: "Lunch",
    time: "14:01",
    image: "assets/feed-06.jpg",
    alt: "A toasted sandwich with a matcha drink at lunch",
  },
  {
    name: "Dinner",
    time: "18:44",
    image: "assets/feed-08.jpg",
    alt: "A bowl of katsu curry and rice at dinner",
  },
];

function MealStory() {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(!document.hidden);
  const [index, setIndex] = useState(0);
  const [captured, setCaptured] = useState(false);
  const [flash, setFlash] = useState(0);
  const [shots, setShots] = useState([]);
  const [advanceKey, setAdvanceKey] = useState(0);
  const stackRef = useRef(null);
  const meal = MEALS[index];
  const playing = !paused && !reducedMotion && visible && documentVisible;

  useEffect(() => {
    const root = stackRef.current;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(root);
    const onVisibility = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const capture = () => {
    setCaptured(true);
    if (!reducedMotion) setFlash((value) => value + 1);
    setShots((previous) =>
      previous.includes(index) ? previous : [...previous, index],
    );
  };

  useEffect(() => {
    if (!playing || captured) return;
    const timer = setTimeout(capture, 1900);
    return () => clearTimeout(timer);
  }, [playing, captured, index]);

  useEffect(() => {
    if (reducedMotion) setFlash(0);
  }, [reducedMotion]);

  const changeMeal = (next) => {
    setIndex(next);
    setCaptured(false);
  };
  const nextMeal = () => setAdvanceKey((value) => value + 1);

  return (
    <div className="meal-story" ref={stackRef}>
      <div className="camera-heading">
        <span className="camera-heading__label">
          <span />A day on BeMeal
        </span>
        <button
          type="button"
          className="camera-pause"
          onClick={() => setPaused((value) => !value)}
          aria-label={
            reducedMotion
              ? "Animation disabled by reduced motion preference"
              : paused
                ? "Play meal animation"
                : "Pause meal animation"
          }
          aria-pressed={paused}
          disabled={!!reducedMotion}
        >
          {reducedMotion ? "Motion off" : paused ? "Play" : "Pause"}
          <span aria-hidden="true">{paused ? "▷" : "Ⅱ"}</span>
        </button>
      </div>
      <div className="camera-view">
        <Stack
          cards={MEALS.map((item) => (
            <div className="meal-photo" key={item.name}>
              <img
                src={item.image}
                alt={item.alt}
                width="736"
                height="979"
                draggable="false"
              />
              <div className="meal-photo__meta">
                <span>{item.name}</span>
                <time dateTime={item.time}>{item.time}</time>
              </div>
            </div>
          ))}
          layout="deck"
          spread={0.28}
          depth={0.3}
          radius={12}
          tilt={0}
          autoplay={playing}
          autoplayDelay={4600}
          onChange={changeMeal}
          sendToBackOnClick
          advanceKey={advanceKey}
          ariaLabel="Meal photos. Press Enter or the right arrow for the next meal."
        />
        <div
          className={`camera-viewfinder ${captured ? "is-captured" : ""}`}
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
          <i />
        </div>
        {flash > 0 && !reducedMotion && (
          <div key={flash} className="camera-flash" aria-hidden="true" />
        )}
        <div className="camera-notification" aria-hidden="true">
          {reducedMotion ? (
            <p>{captured ? "That's a BeMeal." : "Time to BeMeal."}</p>
          ) : (
            <BlurText
              key={index}
              text={captured ? "That's a BeMeal." : "Time to BeMeal."}
              trigger="load"
              blur={3}
              distance={7}
              delay={40}
              stepDuration={0.15}
            />
          )}
        </div>
      </div>
      <div className="camera-controls">
        <div className="meal-contact-sheet" aria-label="Meals photographed">
          {MEALS.map((item, position) => (
            <div
              key={item.name}
              className={`meal-contact ${shots.includes(position) ? "is-taken" : ""}`}
            >
              <img src={item.image} alt="" width="40" height="48" />
              <span>{item.name}</span>
              <span
                className="meal-contact__check"
                aria-label={
                  shots.includes(position) ? "Photographed" : "Not photographed"
                }
              >
                {shots.includes(position) ? "✓" : "·"}
              </span>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="camera-shutter"
          onClick={captured ? nextMeal : capture}
          aria-label={
            captured
              ? "Show next meal"
              : `Take ${meal.name.toLowerCase()} preview photo`
          }
        >
          <span />
        </button>
      </div>
      <p className="sr-only" aria-live="off">
        Preview: {meal.name} at {meal.time}.{" "}
        {captured ? "Photo taken." : "Ready to photograph."}
      </p>
    </div>
  );
}

createRoot(document.getElementById("meal-story")).render(<MealStory />);
