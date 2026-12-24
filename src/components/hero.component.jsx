import { ParallaxLayer } from "@react-spring/parallax";

const Hero = ({ onSeeWork }) => (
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
    <ParallaxLayer offset={0.8} speed={0.8}>
      <button type="button" className="see-work" onClick={onSeeWork}>
        See my work <i className="fa-solid fa-arrow-down"></i>
      </button>
    </ParallaxLayer>
  </div>
);

export default Hero;
