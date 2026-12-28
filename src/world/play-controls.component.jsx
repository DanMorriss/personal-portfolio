import { useCallback, useEffect, useRef, useState } from "react";

import "./play-controls.styles.css";

/** Screens run in a second. */
const PACE = 0.5;
const KEYS = { ArrowLeft: -1, ArrowRight: 1 };

const Key = ({ label, icon, children, ...rest }) => (
  <button
    type="button"
    className="play-key"
    aria-label={label}
    // Only the keyboard focuses these, so after a click Space still jumps
    onMouseDown={(event) => event.preventDefault()}
    onContextMenu={(event) => event.preventDefault()}
    {...rest}
  >
    {icon && <i className={`fa-solid ${icon}`}></i>}
    {children}
  </button>
);

/**
 * Runs Dan along with the left and right arrow keys, and jumps him with Space or the up arrow,
 * or with the buttons this shows for a finger or a mouse. Running scrolls the page, and he
 * runs as it does.
 *
 * - `jump`: makes him jump, or missing when he can't.
 * - `launch`: throws a tennis ball for the dogs, likewise.
 * - `enter`: sends him down the pipe he's on, likewise, and returns whether he's on one.
 * - `balls`: how many he has.
 * - `pipe`: the pipe he's standing on, if any.
 * - `blocked`: the `{ href, label }` of a pipe he's been down that the browser wouldn't open, if any.
 * - `onOpened`: called when that's opened by hand.
 */
const PlayControls = ({
  parallax,
  jump,
  launch,
  enter,
  balls,
  pipe,
  blocked,
  onOpened,
}) => {
  const [thrown, setThrown] = useState(false);

  const run = useRef({ way: 0, frame: 0 });

  const go = useCallback(
    (way) => {
      const now = run.current;
      now.way = way;
      if (!way || now.frame) return;
      const page = parallax.current.container.current;
      // Kept here, as the page rounds how far it's scrolled
      let at = page.scrollTop;
      let last = performance.now();
      const step = (time) => {
        if (!now.way) {
          now.frame = 0;
          return;
        }
        const end = page.scrollHeight - page.clientHeight;
        at += (now.way * PACE * page.clientHeight * (time - last)) / 1000;
        at = Math.max(0, Math.min(end, at));
        last = time;
        page.scrollTop = at;
        now.frame = requestAnimationFrame(step);
      };
      now.frame = requestAnimationFrame(step);
    },
    [parallax],
  );

  const toss = useCallback(() => {
    if (!balls) return;
    launch();
    setThrown(true);
  }, [balls, launch]);

  const sink = useCallback(() => {
    if (enter()) go(0);
  }, [enter, go]);

  useEffect(() => {
    const now = run.current;
    const down = (event) => {
      // Alt or ⌘ with an arrow is the browser's back and forward
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const { key, target } = event;
      const onButton = target.closest?.("button, [role=button]");
      const way = KEYS[key];
      if (way) {
        event.preventDefault();
        go(way);
      } else if (jump && (key === "ArrowUp" || (key === " " && !onButton))) {
        event.preventDefault();
        if (!event.repeat) jump();
      } else if (enter && key === "ArrowDown") {
        event.preventDefault();
        if (!event.repeat) sink();
      } else if (launch && key.toLowerCase() === "t") {
        if (!event.repeat) toss();
      }
    };
    const up = ({ key }) => {
      if (KEYS[key] === now.way) go(0);
    };
    const stop = () => go(0);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
    };
  }, [go, jump, launch, toss, enter, sink]);

  useEffect(() => {
    const now = run.current;
    return () => {
      cancelAnimationFrame(now.frame);
      now.way = now.frame = 0;
    };
  }, []);

  const arrow = (way, label, icon) => (
    <Key
      label={label}
      icon={icon}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        go(way);
      }}
      onPointerUp={() => go(0)}
      onPointerCancel={() => go(0)}
      // Pressed from the keyboard or a screen reader, which can't hold it
      onClick={({ detail }) => {
        if (detail) return;
        const page = parallax.current.container.current;
        page.scrollTop += way * page.clientHeight * 0.25;
      }}
    />
  );

  return (
    <div className="play-controls">
      {jump && (
        <>
          <Key
            label="Jump"
            icon="fa-arrow-up"
            onPointerDown={jump}
            onClick={({ detail }) => !detail && jump()}
          />
          <Key
            label={pipe ? `Go down the pipe: ${pipe.label}` : "Go down a pipe"}
            icon="fa-arrow-down"
            aria-disabled={!pipe}
            onPointerDown={sink}
            onClick={({ detail }) => !detail && sink()}
          />
          <Key
            label={`Throw a ball, ${balls} caught`}
            aria-disabled={!balls}
            onPointerDown={toss}
            onClick={({ detail }) => !detail && toss()}
          >
            <span className="play-ball">{balls}</span>
          </Key>
          <p
            className={`play-tip${blocked ? " play-tip-high" : pipe ? " play-tip-small" : ""}`}
            role="status"
          >
            {blocked ? (
              <a
                href={blocked.href}
                target="_blank"
                rel="noreferrer"
                onClick={onOpened}
              >
                {blocked.label} <i className="fa-solid fa-arrow-right"></i>
              </a>
            ) : pipe ? (
              <>
                Press <i className="fa-solid fa-arrow-down" aria-label="down"></i>{" "}
                to go in
              </>
            ) : (
              balls > 0 &&
              !thrown &&
              "Got one! Press T or tap the ball to throw it"
            )}
          </p>
        </>
      )}
      <div className="play-arrows">
        {arrow(-1, "Run left", "fa-arrow-left")}
        {arrow(1, "Run right", "fa-arrow-right")}
      </div>
    </div>
  );
};

export default PlayControls;
