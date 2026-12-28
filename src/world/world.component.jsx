import { useCallback, useEffect, useRef, useState } from "react";

import { makeBlocks } from "./blocks";
import { COVERED, cardClip, clipTo } from "./edge";
import { makeFetch } from "./fetch";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { AddCard } from "./in-world.component";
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

/** How long after a block's hit its link opens, so the hit is seen, in milliseconds. */
const OPEN_AFTER = 350;
/** How long its button on the card is lit up. */
const LIT_FOR = 1500;

/**
 * Dan and his dogs running through a world for each part of the page, as it's scrolled. There
 * are two pictures: the sky, behind the page, and the ground, in front, so what's on the page
 * stands on it.
 *
 * - `parallax`: the ref of the Parallax it follows.
 * - `stops`: `{ world, from }` for each part, `from` being the screen at which it's run into.
 *   A project also has `start`, the screen it arrives at, and `links`, for its blocks.
 * - `end`: the last screen.
 * - `playing`: whether he's being played, with controls, tennis balls to jump for and throw,
 *   and blocks to hit that open the projects.
 */
const World = ({ parallax, stops, end, playing, children }) => {
  const behind = useRef(null);
  const front = useRef(null);
  const game = useRef({ playing: false, jump() {}, launch() {} });
  const cards = useRef(new Map()); // what's in each world: its element, and { world, clip }
  const [balls, setBalls] = useState(0);
  const [struck, setStruck] = useState(null);
  const [blocked, setBlocked] = useState(null); // a link the browser wouldn't open
  const still = useReducedMotion();
  const jump = useCallback(() => game.current.jump(), []);
  const launch = useCallback(() => game.current.launch(), []);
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
    let place = null; // where he was, for the balls he's passed since
    let pace = 0; // how fast he's going, in pixels a second
    let threw = -Infinity;
    let opening = 0;
    let unlit = 0;
    const blocks = makeBlocks(stops, HURDLE_EVERY);
    const fetch = makeFetch(HURDLE_EVERY, [HOUND_BEHIND, CURLY_BEHIND], blocks.isAt);

    const measure = () => {
      const small = window.innerWidth < 992 || window.innerHeight < 800;
      scale = window.innerWidth < 600 ? 2 : small ? 3 : 4;
      width = Math.ceil(window.innerWidth / scale);
      height = Math.ceil(window.innerHeight / scale);
      floor = height - Math.round(Math.min(24, Math.max(15, height * 0.1)));
      runner = Math.max(74, Math.round(width * 0.22));
      speed = width / CROSSING;
      wall = Math.round(floor - height * 0.3);
      blocks.arrange(speed, runner);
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

      if (game.current.playing && !calm) {
        fetch.draw(ground, cam, floor, lastPlace(), now);
        blocks.draw(ground, cam, floor, now);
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
      const dogLift = (x) => jump(x, cam, 24, 17);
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
        const up = calm ? 0 : leap(now);
        let image = running || up ? stride(dan.running, cam) : dan.standing;
        if (now - threw < 180) image = dan.cheering;
        const over = Math.max(up, jump(runner, cam, 22, 20));
        put(ground, image, runner, floor - over, flip);
      }
      fetch.drawThrown(ground, cam, floor, (place) => dogLift(place - cam));
    };

    /** The nearest way on, in their direction, to where nobody is halfway over a hurdle. */
    const landing = (cam) => {
      const group = [runner - CURLY_BEHIND - 25, runner + 23];
      const place = Math.ceil((cam + group[0]) / HURDLE_EVERY) * HURDLE_EVERY;
      const next = place - cam;
      if (!isHurdle(place) || next > group[1]) return 0;
      return facing > 0 ? next - group[0] : next - group[1];
    };

    /** Opens a block's link, or offers it to be tapped if the browser won't. */
    const open = ({ href, label }) => {
      // Not "noopener", which would hide whether it opened
      const tab = window.open(href, "_blank");
      if (tab) tab.opener = null;
      setBlocked(tab ? null : { href, label });
    };

    /** Knocks him back down from a block he's jumped into, and opens it. */
    const strike = (from, to, now) => {
      const t = (now - leapt) / LEAP_TIME;
      if (t > 0.5) return; // He's on his way down
      const block = blocks.hit(from, to, leap(now), now);
      if (!block) return;
      leapt = now - (1 - t) * LEAP_TIME;
      setStruck(block.href);
      setBlocked(null);
      clearTimeout(opening);
      clearTimeout(unlit);
      opening = setTimeout(() => open(block), OPEN_AFTER);
      unlit = setTimeout(() => setStruck(null), LIT_FOR);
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
        strike(place ?? here, here, now);
      }
      if (fetch.busy()) {
        const wallAt = (end - CLIMB) * speed + runner;
        fetch.step(passed / 1000, here, pace, width, 6, wallAt);
      }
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
      if (fetch.busy() || performance.now() - lately < 200) {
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
      if (now - leapt < LEAP_TIME || at >= end - CLIMB) return;
      leapt = now;
      wake();
    };
    controls.launch = () => {
      const now = performance.now();
      if (place === null || at >= end - CLIMB) return;
      if (fetch.launch(place, leap(now), facing, pace, width)) {
        threw = now;
        wake();
      }
    };
    const resize = () => {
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
      clearTimeout(opening);
      clearTimeout(unlit);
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
          balls={balls}
          blocked={blocked}
          onOpened={() => setBlocked(null)}
        />
      )}
    </>
  );
};

export default World;
