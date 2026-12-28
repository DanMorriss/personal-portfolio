import { useCallback, useEffect, useRef, useState } from "react";

import { COVERED, cardClip, clipTo } from "./edge";
import { makeFetch } from "./fetch";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { AddCard } from "./in-world.component";
import { PIPE, makePipes } from "./pipes";
import PlayControls from "./play-controls.component";
import { makeSprites } from "./sprites";
import { Struck } from "./struck";
import { WORLDS, drawWall } from "./worlds";

import "./world.styles.css";

/** Screens of scrolling to run the width of the screen. */
const CROSSING = 0.55;
/** The last of the page, which is climbed rather than run. */
const CLIMB = 0.35;
const HURDLE_EVERY = 230;
const STRIDE = 34;
const HOUND_BEHIND = 27;
const CURLY_BEHIND = 53;
/** How long they stand before the dogs sit down. */
const PATIENCE = 900;

/** Far enough off the screen for an edge to be clear of it, and of a card's shadow. */
const AWAY = 80;

/** How high he jumps when he's told to, and for how long, in milliseconds. */
const LEAP_HIGH = 32;
const LEAP_TIME = 620;

/** Going down a pipe, in milliseconds: standing in the middle, sinking, and staying down. */
const SETTLE = 120;
const SINK = 450;
const UNDER = 350;
/** How far down is out of sight. */
const DEEP = 30;

/**
 * Dan and his dogs running through a world for each part of the page, as it's scrolled. There
 * are two pictures: the sky, behind the page, and the ground, in front, so what's on the page
 * stands on it.
 *
 * - `parallax`: the ref of the Parallax it follows.
 * - `stops`: `{ world, from }` for each part, `from` being the screen at which it's run into.
 *   A project also has `start`, the screen it arrives at, and `links`, for its pipes.
 * - `end`: the last screen.
 * - `playing`: whether he's being played, with controls, tennis balls to jump for and throw,
 *   and pipes to go down that open the projects.
 */
const World = ({ parallax, stops, end, playing, children }) => {
  const behind = useRef(null);
  const front = useRef(null);
  const game = useRef({ playing: false, jump() {}, launch() {}, enter() {} });
  const cards = useRef(new Map()); // what's in each world: its element, and { world, clip }
  const [balls, setBalls] = useState(0);
  const [struck, setStruck] = useState(null);
  const [pipe, setPipe] = useState(null); // the one he's standing on
  const [blocked, setBlocked] = useState(null); // a link the browser wouldn't open
  const still = useReducedMotion();
  const jump = useCallback(() => game.current.jump(), []);
  const launch = useCallback(() => game.current.launch(), []);
  const enter = useCallback(() => game.current.enter(), []);
  const addCard = useCallback((card, world) => {
    const all = cards.current;
    all.set(card, { world });
    game.current.wake?.();
    return () => all.delete(card);
  }, []);

  useEffect(() => {
    const page = parallax.current.container.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sky = behind.current.getContext("2d");
    const ground = front.current.getContext("2d");
    const sprites = makeSprites();

    let frame = 0;
    let width, height, scale, floor, runner, speed, wall;
    let at = null; // the screen they've reached
    let coast = 0; // how much further they ran after the scrolling stopped, to land a jump
    let facing = 1;
    let stopped = 0; // when they stopped
    let last = 0;
    let leapt = -Infinity; // when he was told to jump
    let leaptFrom = 0; // and how high up he was
    let place = null; // where he was, for the balls he's passed since
    let pace = 0; // how fast he's going, in pixels a second
    let threw = -Infinity;
    let trip = null; // down a pipe: { pipe, time, opened }
    let hint = true; // until he's been down one
    const slots = [HOUND_BEHIND, CURLY_BEHIND];
    const pipes = makePipes(stops, HURDLE_EVERY, slots);
    const fetch = makeFetch(HURDLE_EVERY, slots, pipes.isAt);

    const measure = () => {
      const small = window.innerWidth < 992 || window.innerHeight < 800;
      scale = window.innerWidth < 600 ? 2 : small ? 3 : 4;
      width = Math.ceil(window.innerWidth / scale);
      height = Math.ceil(window.innerHeight / scale);
      floor = height - Math.round(Math.min(24, Math.max(15, height * 0.1)));
      runner = Math.max(74, Math.round(width * 0.22));
      speed = width / CROSSING;
      wall = Math.round(floor - height * 0.3);
      pipes.arrange(speed, runner);
      for (const canvas of [behind.current, front.current]) {
        canvas.width = width;
        canvas.height = height;
        canvas.style.width = `${width * scale}px`;
        canvas.style.height = `${height * scale}px`;
      }
    };

    const scrolled = () => page.scrollTop / page.clientHeight;

    /** Where hurdles and balls stop, before the wall. */
    const lastPlace = () => (end - CLIMB) * speed + runner - 100;

    /** Whether there's a hurdle this far along: none at the very start, or near the wall. */
    const isHurdle = (place) =>
      place > 0 && place < lastPlace();

    /** How far off the ground someone is at x, from the hurdles near them. */
    const jump = (x, cam, reach, high) => {
      const place = Math.round((cam + x) / HURDLE_EVERY) * HURDLE_EVERY;
      const away = Math.abs(place - cam - x) / reach;
      const jumps = isHurdle(place) && away < 1 && !still.matches;
      return jumps ? high * (1 - away * away) : 0;
    };

    /** How far off the ground he is because he was told to jump. */
    const leap = (now) => {
      const t = Math.max(0, now - leapt) / LEAP_TIME;
      return t < 1 ? LEAP_HIGH * 4 * t * (1 - t) : 0;
    };

    /** Whether there are pipes, and balls: only when he's played. */
    const inPlay = () => game.current.playing && !still.matches;

    /** How far off the ground he is at a place, from a pipe or a jump, but not a hurdle. */
    const liftOf = (place, now) => {
      const pipe = inPlay() ? pipes.lift(place) : 0;
      const t = Math.min(1, (now - leapt) / LEAP_TIME);
      return Math.max(pipe, leap(now) + leaptFrom * (1 - t * t));
    };

    const put = (c, { image, x, y }, atX, atY, flip) => {
      c.save();
      c.translate(Math.round(atX), Math.round(atY));
      if (flip) c.scale(-1, 1);
      c.drawImage(image, -x, -y);
      c.restore();
    };

    /** Covers each card and picture with the worlds either side of its own. */
    const clipCards = (edges) => {
      const changed = [];
      // All measured, then all changed, so the page is only laid out once
      cards.current.forEach((card, element) => {
        const i = stops.findIndex(({ world }) => world === card.world);
        const [from, to] = [edges[i], edges[i + 1]];
        const away = from > width || to < -10;
        const clip = away
          ? COVERED
          : cardClip(element.getBoundingClientRect(), from, to, scale);
        if (clip !== card.clip) changed.push([element, card, clip]);
      });
      for (const [element, card, clip] of changed) {
        element.style.clipPath = clip;
        card.clip = clip;
      }
    };

    const draw = (now) => {
      const calm = still.matches;
      const time = calm ? 0 : now / 1000;
      const running = calm ? null : now - stopped < 60;
      const lastRun = end - CLIMB;
      const run = Math.min(at, lastRun);
      const cam = run * speed + coast;
      const climbed = calm ? 0 : Math.max(0, (at - lastRun) / CLIMB);

      sky.clearRect(0, 0, width, height);
      ground.clearRect(0, 0, width, height);
      const edge = (page) =>
        calm
          ? page <= at + 0.2
            ? -AWAY
            : width + AWAY
          : runner + (page - at) * speed;
      const edges = stops.map(({ from }, i) => (i ? edge(from) : -AWAY));
      edges.push(width + AWAY);
      clipCards(edges);
      stops.forEach(({ world }, i) => {
        const [left, right] = [edges[i], edges[i + 1]];
        if (right < -10 || left > width) return;
        for (const [c, paint] of [
          [sky, () => WORLDS[world].sky(sky, cam, floor, time)],
          [
            ground,
            () => {
              WORLDS[world].ground(ground, cam, floor);
              const first = Math.max(1, Math.floor(cam / HURDLE_EVERY));
              for (let n = first; n * HURDLE_EVERY < cam + width + 20; n++) {
                if (isHurdle(n * HURDLE_EVERY)) {
                  WORLDS[world].hurdle(ground, n * HURDLE_EVERY - cam, floor, n, time);
                }
              }
            },
          ],
        ]) {
          c.save();
          clipTo(c, left, right);
          paint();
          c.restore();
        }
      });

      const wallX = runner + 8 + (lastRun - run) * speed;
      if (wallX < width + 30) drawWall(ground, wallX, floor, floor - wall);

      if (inPlay()) {
        pipes.draw(ground, cam, floor, now, cam + runner, hint);
        fetch.draw(ground, cam, floor, lastPlace(), now);
      }

      const waited = now - stopped;
      const stride = (frames, distance) => {
        const step = Math.floor((distance / STRIDE) * frames.length);
        return frames[((step % frames.length) + frames.length) % frames.length];
      };
      const pose = (one, distance) => {
        if (calm) return one.sitting[0];
        if (running) {
          return stride(one.running, distance);
        }
        if (waited > PATIENCE) return one.sitting[Math.floor(now / 220) % 2];
        return one.standing;
      };
      const flip = facing < 0;
      // The dogs follow him, and lead the way back, unless they're after a ball
      const dogLift = (x) =>
        Math.max(jump(x, cam, 24, 17), inPlay() ? pipes.dogLift(cam + x) : 0);
      [
        [sprites.curly, fetch.dogs[1], 9],
        [sprites.hound, fetch.dogs[0], 0],
      ].forEach(([one, dog, ahead]) => {
        const x = dog.out ? dog.place - cam : runner - dog.behind;
        const image = dog.out
          ? stride(one.running, dog.place + ahead)
          : pose(one, cam + ahead);
        put(ground, image, x, floor - dogLift(x), dog.out ? dog.facing < 0 : flip);
      });

      const { dan } = sprites;
      if (climbed > 0.98) {
        put(ground, dan.cheering, wallX + 11, wall);
      } else if (climbed > 0) {
        const up = climbed * (floor - wall);
        put(ground, dan.climbing[Math.floor(up / 6) % 2], runner + 3, floor - up);
      } else {
        const up = calm ? 0 : liftOf(cam + runner, now);
        const leaping = !calm && leap(now) > 0;
        let image = (running && !trip) || leaping ? stride(dan.running, cam) : dan.standing;
        if (now - threw < 180) image = dan.cheering;
        const over = Math.max(up, jump(runner, cam, 22, 20));
        const down = depth();
        ground.save();
        if (down) {
          ground.beginPath();
          ground.rect(0, 0, width, floor - PIPE);
          ground.clip();
        }
        put(ground, image, runner, floor - over + down * DEEP, flip);
        ground.restore();
      }
      fetch.drawThrown(ground, cam, floor, (place) => dogLift(place - cam));
    };

    /** The nearest way on, in their direction, to where nobody is halfway over a hurdle. */
    const pastHurdle = (cam) => {
      const group = [runner - CURLY_BEHIND - 25, runner + 23];
      const place = Math.ceil((cam + group[0]) / HURDLE_EVERY) * HURDLE_EVERY;
      const next = place - cam;
      if (!isHurdle(place) || next > group[1]) return 0;
      return facing > 0 ? next - group[0] : next - group[1];
    };

    /** The same for pipes too, or to the middle of the one he's on. */
    const landing = (cam) => {
      if (!inPlay()) return pastHurdle(cam);
      const on = pipes.at(cam + runner);
      if (on) return on.place - cam - runner;
      let further = 0;
      while (Math.abs(further) < HURDLE_EVERY) {
        const past = pastHurdle(cam + further);
        if (past) further += past;
        else if (pipes.canStop(cam + further + runner)) break;
        else further += facing;
      }
      return further;
    };

    /** Opens a pipe's link, or offers it to be tapped if the browser won't. */
    const open = ({ href, label }) => {
      // Not "noopener", which would hide whether it opened
      const tab = window.open(href, "_blank");
      if (tab) tab.opener = null;
      setBlocked(tab ? null : { href, label });
    };

    const leave = () => {
      trip = null;
      setStruck(null);
    };

    /** Takes him further down the pipe, or back out of it. */
    const travel = (passed, here, now) => {
      // Scrolled away
      if (pipes.at(scrolled() * speed + runner) !== trip.pipe) return leave();
      // Once he's landed, in the middle of it
      if (now - leapt < LEAP_TIME) return undefined;
      if (Math.abs(trip.pipe.place - here) > 3) return undefined;
      // Only counted while the page is seen, so he comes out when they come back to it
      trip.time += passed;
      if (!trip.opened && trip.time >= SETTLE + SINK) {
        trip.opened = true;
        open(trip.pipe);
      }
      return trip.time >= SETTLE + SINK + UNDER + SINK ? leave() : undefined;
    };

    /** How far down the pipe he is, from 0 to 1. */
    const depth = () => {
      if (!trip) return 0;
      const down = (trip.time - SETTLE) / SINK;
      const out = (trip.time - SETTLE - SINK - UNDER) / SINK;
      return Math.max(0, Math.min(1, down, 1 - out));
    };

    const tick = (now) => {
      frame = 0;
      const target = scrolled();
      if (at === null) at = target;
      const before = at;
      const passed = Math.min(50, now - last || 16);
      last = now;
      if (still.matches) {
        at = target;
        coast = 0;
        draw(now);
        return;
      }
      const ease = 1 - Math.exp(-passed / 90);
      at = Math.abs(target - at) < 0.0004 ? target : at + (target - at) * ease;

      // The wall is where it is, however far they coasted
      if (at >= end - CLIMB) coast = 0;
      let moved = (at - before) * speed;
      if (Math.abs(moved) > 0.05) {
        facing = moved > 0 ? 1 : -1;
        coast *= 0.9;
      } else if (at < end - CLIMB) {
        const further = landing(at * speed + coast);
        const step = Math.sign(further) * Math.min(Math.abs(further), passed * 0.12);
        coast += step;
        moved = step;
      }
      if (Math.abs(moved) > 0.05) stopped = now;

      const here = Math.min(at, end - CLIMB) * speed + coast + runner;
      pace = place === null ? 0 : ((here - place) * 1000) / passed;
      if (game.current.playing && at < end - CLIMB) {
        fetch.take(place ?? here, here, leap(now), lastPlace(), now);
      }
      if (fetch.busy()) {
        const wallAt = (end - CLIMB) * speed + runner;
        fetch.step(passed / 1000, here, pace, width, 6, wallAt);
      }
      if (trip) travel(passed, here, now);
      const resting = inPlay() && !trip && Math.abs(moved) <= 0.05;
      setPipe((resting && at < end - CLIMB && pipes.at(here)) || null);
      setBalls(fetch.held());
      place = here;
      draw(now);
      next();
    };

    // Every frame while they run, then a few a second to wag and twinkle
    let rest = 0;
    const next = () => {
      if (frame || document.hidden) return;
      clearTimeout(rest);
      const lately = Math.max(stopped, leapt + LEAP_TIME);
      if (trip || fetch.busy() || performance.now() - lately < 200) {
        frame = requestAnimationFrame(tick);
      } else {
        rest = setTimeout(() => {
          frame = requestAnimationFrame(tick);
        }, 110);
      }
    };
    const wake = () => {
      clearTimeout(rest);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const controls = game.current;
    controls.wake = wake;
    controls.jump = () => {
      const now = performance.now();
      // One jump at a time, and not up the wall
      if (trip || now - leapt < LEAP_TIME || at >= end - CLIMB) return;
      leaptFrom = place === null ? 0 : liftOf(place, now);
      leapt = now;
      wake();
    };
    controls.launch = () => {
      const now = performance.now();
      if (trip || place === null || at >= end - CLIMB) return;
      if (fetch.launch(place, liftOf(place, now), facing, pace, width)) {
        threw = now;
        wake();
      }
    };
    controls.enter = () => {
      if (trip || !inPlay() || place === null || at >= end - CLIMB) return false;
      const pipe = pipes.near(place);
      if (!pipe) return false;
      trip = { pipe, time: 0, opened: false };
      hint = false;
      setStruck(pipe.href);
      setBlocked(null);
      // Takes the page to where he's in the middle of it
      page.scrollTop = ((pipe.place - runner) / speed) * page.clientHeight;
      wake();
      return true;
    };
    const resize = () => {
      if (trip) leave();
      measure();
      place = null;
      wake();
    };

    measure();
    wake();
    page.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", wake);
    still.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      page.removeEventListener("scroll", wake);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", wake);
      still.removeEventListener("change", wake);
    };
  }, [parallax, stops, end]);

  useEffect(() => {
    game.current.playing = playing;
    game.current.wake();
  }, [playing]);

  return (
    <>
      <canvas ref={behind} className="world world-sky" aria-hidden="true" />
      <AddCard.Provider value={addCard}>
        <Struck.Provider value={struck}>
          <div className="world-page">{children}</div>
        </Struck.Provider>
      </AddCard.Provider>
      <canvas ref={front} className="world world-ground" aria-hidden="true" />
      {playing && (
        <PlayControls
          parallax={parallax}
          jump={still ? undefined : jump}
          launch={still ? undefined : launch}
          enter={still ? undefined : enter}
          balls={balls}
          pipe={pipe}
          blocked={blocked}
          onOpened={() => setBlocked(null)}
        />
      )}
    </>
  );
};

export default World;
