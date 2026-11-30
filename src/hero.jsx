import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import useReducedMotion from "./useReducedMotion.js";
import Stack from "./components/Stack.jsx";
import BlurText from "./components/BlurText.jsx";
import OptionalVisual from "./components/OptionalVisual.jsx";
import useVisibleReady from "./useVisibleReady.js";
import "./hero.css";

const MicroSlats = lazy(() => import("./components/MicroSlats.jsx"));
const backgroundTarget = document.getElementById("hero-background");

function HeroBackground({ paused, reducedMotion }) {
  const ready = useVisibleReady(backgroundTarget, !reducedMotion);
  if (!backgroundTarget) return null;
  return createPortal(
    <OptionalVisual>
      {ready && !reducedMotion && (
        <Suspense fallback={null}>
          <MicroSlats
            preset="tide"
            color="#80633a"
            glintColor="#e9b661"
            backgroundColor="#11130f"
            speed={0.22}
            glint={0.5}
            slatWidth={5}
            slatHeight={19}
            gap={5}
            interactive={false}
            intro={false}
            paused={paused}
          />
        </Suspense>
      )}
    </OptionalVisual>,
    backgroundTarget,
  );
}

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

function PlaybackIcon({ paused }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {paused ? (
        <path d="m7 4 8 6-8 6V4Z" fill="currentColor" stroke="none" />
      ) : (
        <>
          <path
            d="M7 4v12M13 4v12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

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
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) =>
            setVisible(entry.isIntersecting),
          )
        : null;
    observer?.observe(root);
    const onVisibility = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer?.disconnect();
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
  const entrance = reducedMotion
    ? { duration: 0 }
    : { type: "spring", bounce: 0, duration: 0.9 };

  return (
    <div
      className="meal-story"
      ref={stackRef}
      role="group"
      aria-label="Interactive BeMeal app preview"
    >
      <HeroBackground paused={paused} reducedMotion={reducedMotion} />
      <motion.figure
        className="day-moment day-moment--morning"
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, x: 30, rotate: -2 }}
        animate={{ opacity: 1, x: 0, rotate: -11 }}
        transition={{ ...entrance, delay: reducedMotion ? 0 : 0.25 }}
      >
        <img
          src={MEALS[0].image}
          alt=""
          width="736"
          height="979"
          draggable="false"
        />
        <figcaption>
          <span>Breakfast</span>
          <time>09:02</time>
        </figcaption>
      </motion.figure>
      <motion.figure
        className="day-moment day-moment--evening"
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, x: -30, rotate: 2 }}
        animate={{ opacity: 1, x: 0, rotate: 11 }}
        transition={{ ...entrance, delay: reducedMotion ? 0 : 0.4 }}
      >
        <img
          src={MEALS[2].image}
          alt=""
          width="736"
          height="979"
          draggable="false"
        />
        <figcaption>
          <span>Dinner</span>
          <time>18:44</time>
        </figcaption>
      </motion.figure>
      <motion.div
        className="camera-phone"
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={entrance}
      >
        <div className="camera-status" aria-hidden="true">
          <time>{meal.time}</time>
          <span className="camera-island" />
          <svg viewBox="0 0 28 12" fill="none">
            <rect
              x="1"
              y="2"
              width="22"
              height="8"
              rx="2"
              stroke="currentColor"
            />
            <path d="M25 5v2" stroke="currentColor" strokeWidth="2" />
            <rect
              x="3"
              y="4"
              width="16"
              height="4"
              rx="1"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="camera-heading">
          <strong>BeMeal.</strong>
          <span>Your day, as it is.</span>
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
            spread={0.18}
            depth={0.2}
            radius={20}
            tilt={0}
            autoplay={playing}
            autoplayDelay={4600}
            onChange={changeMeal}
            sendToBackOnClick
            advanceKey={advanceKey}
            ariaLabel="Meal photos. Press Enter or the right arrow for the next meal."
          />
          <div
            className={"camera-viewfinder" + (captured ? " is-captured" : "")}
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
              <p>{captured ? "That’s a BeMeal." : "Time to BeMeal."}</p>
            ) : (
              <BlurText
                key={index + "-" + captured}
                text={captured ? "That’s a BeMeal." : "Time to BeMeal."}
                trigger="load"
                blur={2}
                distance={4}
                delay={35}
                stepDuration={0.12}
              />
            )}
          </div>
          <div className="camera-controls glass-surface glass-surface--clear">
            <span className="camera-meal-count" aria-hidden="true">
              <b>{String(index + 1).padStart(2, "0")}</b> / 03
            </span>
            <button
              type="button"
              className="camera-shutter"
              onClick={captured ? nextMeal : capture}
              aria-label={
                captured
                  ? "Show next meal"
                  : "Take " + meal.name.toLowerCase() + " preview photo"
              }
            >
              <span />
            </button>
            <button
              type="button"
              className="camera-pause"
              onClick={() => setPaused((value) => !value)}
              aria-label={
                reducedMotion
                  ? "Animation disabled by reduced motion preference"
                  : paused
                  ? "Play preview animation"
                  : "Pause preview animation"
              }
              aria-pressed={paused}
              disabled={!!reducedMotion}
            >
              <PlaybackIcon paused={paused} />
              <span>
                {reducedMotion ? "Motion off" : paused ? "Play" : "Pause"}
              </span>
            </button>
          </div>
        </div>
        <span className="camera-home" aria-hidden="true" />
      </motion.div>
      <div className="meal-contact-sheet" aria-label="Meals photographed">
        {MEALS.map((item, position) => (
          <div
            key={item.name}
            className={
              "meal-contact" +
              (shots.includes(position) ? " is-taken" : "") +
              (index === position ? " is-current" : "")
            }
          >
            <img src={item.image} alt="" width="28" height="35" />
            <span>
              {item.name}
              <time dateTime={item.time}>{item.time}</time>
            </span>
            {shots.includes(position) && (
              <svg
                className="meal-contact__check"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m3 6 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span className="sr-only">
              {shots.includes(position) ? "Photographed" : "Not photographed"}
            </span>
          </div>
        ))}
      </div>
      <p className="camera-demo-label">A day on BeMeal. Try the shutter.</p>
      <p className="sr-only" aria-live="off">
        Preview: {meal.name} at {meal.time}.{" "}
        {captured ? "Photo taken." : "Ready to photograph."}
      </p>
    </div>
  );
}

createRoot(document.getElementById("meal-story")).render(<MealStory />);
