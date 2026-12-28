import { makeBlocks } from "./blocks";
import { makeStops } from "./stops";

const EVERY = 230;
const HIGH_ENOUGH = 25;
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
])("on %s, %i wide, each link has a block of its own in its world", (layout, width, runner) => {
  const stops = makeStops(...LAYOUTS[layout]);
  const speed = width / 0.55;
  const blocks = makeBlocks(stops, EVERY);
  blocks.arrange(speed, runner);

  const hits = [];
  stops.forEach(({ from }, i) => {
    const to = stops[i + 1]?.from ?? from + 1;
    for (let n = 0; (n + 0.5) * EVERY < to * speed + runner; n++) {
      const place = (n + 0.5) * EVERY;
      if (place < from * speed + runner) continue;
      const block = blocks.hit(place, place, HIGH_ENOUGH, 0);
      expect(Boolean(block)).toBe(blocks.isAt(n));
      if (block) hits.push([i, block.href]);
    }
  });
  expect(hits).toEqual(
    stops.flatMap(({ links = [] }, i) => links.map(({ href }) => [i, href])),
  );
});

test("a block is only hit from right under it, by a jump that's high enough", () => {
  const blocks = makeBlocks(
    [{ start: 1, links: [{ word: "CODE", href: "a" }] }],
    EVERY,
  );
  blocks.arrange(100, 0); // so it's at 115
  expect(blocks.hit(115, 115, 10, 0)).toBeUndefined();
  expect(blocks.hit(80, 90, HIGH_ENOUGH, 0)).toBeUndefined();
  expect(blocks.hit(90, 110, HIGH_ENOUGH, 0).href).toBe("a");
});
