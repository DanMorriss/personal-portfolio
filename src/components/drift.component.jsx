import { ParallaxLayer } from "@react-spring/parallax";

/**
 * Something that drifts past at its own speed. `top` is how far down the screen it is (0 to 1)
 * when the page has been scrolled to `at`, so it can be placed by where it's seen, whatever
 * its speed.
 */
const Drift = ({ at, top, speed, children }) => {
  const page = Math.floor(at);
  const start = top + (at - page) * (1 + speed);
  return (
    <ParallaxLayer offset={page} speed={speed} className="drift">
      <div
        // Not in vh, which on a phone counts what's under the browser's address bar
        style={{ position: "relative", height: "100%", top: `${start * 100}%` }}
      >
        {children}
      </div>
    </ParallaxLayer>
  );
};

export default Drift;
