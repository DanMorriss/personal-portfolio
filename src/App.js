import { Globals } from "@react-spring/web";
import "tippy.js/dist/tippy.css";
import "tippy.js/animations/scale.css";

import "./app.styles.scss";
import { useMediaQuery } from "./hooks/use-media-query";
import LandingDesktop from "./pages/landing-desktop";
import LandingMobile from "./pages/landing-mobile";

function App() {
  const isSmall = useMediaQuery("(max-width: 991px)");
  // Things still move with the scroll, but nothing glides or flickers (index.css) by itself
  Globals.assign({
    skipAnimation: useMediaQuery("(prefers-reduced-motion: reduce)"),
  });

  return <main>{isSmall ? <LandingMobile /> : <LandingDesktop />}</main>;
}

export default App;
