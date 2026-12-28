import { makePipes } from "./pipes";
import { makeStops } from "./stops";

const EVERY = 230;
const SLOTS = [27, 53];
// First project, screens for each, and the footer, as in each landing page
const LAYOUTS = {
  desktop: [2.5, 1.5, 11.5],
  mobile: [2.5, 2, 14.6],
};

test.each([
  ["desktop", 248, 74],
  ["desktop", 360, 79],
  ["desktop", 640, 141],
  ["mobile", 160, 74],
  ["mobile", 195, 74],
  ["mobile", 331, 74],
])("on %s, %i wide, each link has a pipe of its own in its world", (layout, width, runner) => {
  const stops = makeStops(...LAYOUTS[layout]);
  const speed = width / 0.55;
  const pipes = makePipes(stops, EVERY, SLOTS);
  pipes.arrange(speed, runner);

  const found = [];
  stops.forEach(({ from }, i) => {
    const to = stops[i + 1]?.from ?? from + 1;
    for (let n = 0; (n + 0.5) * EVERY < to * speed + runner; n++) {
      const place = (n + 0.5) * EVERY;
      if (place < from * speed + runner) continue;
      const pipe = pipes.at(place);
      expect(Boolean(pipe)).toBe(pipes.isAt(n));
      if (pipe) found.push([i, pipe.href]);
    }
  });
  expect(found).toEqual(
    stops.flatMap(({ links = [] }, i) => links.map(({ href }) => [i, href])),
  );
});

test("nobody stops in the air beside a pipe", () => {
  const pipes = makePipes([{ start: 1, links: [{ word: "CODE", href: "a" }] }], EVERY, SLOTS);
  pipes.arrange(100, 0); // so it's at 115
  expect(pipes.at(115).href).toBe("a");
  expect(pipes.at(140)).toBeUndefined();
  for (let place = 0; place < 300; place++) {
    if (!pipes.canStop(place) || pipes.at(place)) continue;
    expect(pipes.lift(place)).toBe(0);
    for (const behind of SLOTS) {
      expect([0, 20]).toContain(pipes.dogLift(place - behind));
    }
  }
  // In the middle of it, the dogs wait on the ground
  expect(SLOTS.map((behind) => pipes.dogLift(115 - behind))).toEqual([0, 0]);
});
