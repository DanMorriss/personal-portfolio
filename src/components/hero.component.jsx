import { ParallaxLayer } from "@react-spring/parallax";

import { useReducedMotion } from "../hooks/use-reduced-motion";

const Hero = ({ playing, onPlay }) => {
  const still = useReducedMotion();
  return (
    <div className="hero-section">
      <ParallaxLayer offset={0.2} speed={0.4}>
        <h1 className="tracking-in-expand">Dan Morriss</h1>
      </ParallaxLayer>
      <ParallaxLayer offset={0.5} speed={1.5}>
        <p className="hero-role text-focus-in">
          <span className="poppins">{"<"}</span> Software Developer{" "}
          <span className="poppins">{"/>"}</span>
        </p>
      </ParallaxLayer>
      <ParallaxLayer offset={0.72} speed={0.8}>
        {playing ? (
          <p className="play" role="status">
            Hold <i className="fa-solid fa-arrow-left" aria-label="left"></i>{" "}
            <i className="fa-solid fa-arrow-right" aria-label="right"></i> to run
            {!still && (
              <>
                ,{" "}
                <i className="fa-solid fa-arrow-up" aria-label="up"></i> to jump
              </>
            )}
          </p>
        ) : (
          <button type="button" className="play" onClick={onPlay}>
            Scroll or click to play{" "}
            <i className="fa-solid fa-arrow-down play-down"></i>
          </button>
        )}
      </ParallaxLayer>
    </div>
  );
};

export default Hero;
