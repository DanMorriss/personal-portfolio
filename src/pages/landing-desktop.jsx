import { useRef } from "react";
import { Parallax, ParallaxLayer } from "@react-spring/parallax";
import Image from "react-bootstrap/Image";

import AboutDan from "../components/about-dan/about-dan.component";
import ContactLinks from "../components/contact-links.component";
import Drift from "../components/drift.component";
import Hero from "../components/hero.component";
import ProjectLinks from "../components/projects/project-links.component";
import ProjectTitle from "../components/projects/project-title.component";
import TechStack from "../components/tech-stack/tech-stack.component";
import { PROJECTS } from "../data/projects";
import { FLOATING_TECH, TECH } from "../data/tech";

import "./landing-desktop.styles.css";

// Everything is placed by how far the page has been scrolled, in screens.
const ABOUT = 1;
const FIRST_PROJECT = 2.5;
const EACH_PROJECT = 1.5;
/** How long a project's words stay still while its devices go by. */
const PINNED = 0.5;
const FOOTER = FIRST_PROJECT + EACH_PROJECT * PROJECTS.length;

/** How fast each logo and device drifts, and how far down it is as its section arrives. */
const LOGO_DRIFTS = [
  [1.1, 0.75],
  [0.2, 0.62],
  [1.4, 0.85],
  [0.8, 0.02],
  [0.3, 0.82],
  [0.6, 0.04],
  [0.1, 0.8],
  [1.6, 0.7],
  [0.7, 0.08],
  [0.2, 0.66],
];
const DEVICE_SPEEDS = { mobile: 0.25, tablet: 0.45, laptop: 0.25, desktop: 0.1 };

function LandingDesktop() {
  const parallax = useRef(null);

  return (
    <div className="landing-desktop">
      <Parallax pages={FOOTER + 1} ref={parallax}>
        <Hero onSeeWork={() => parallax.current.scrollTo(FIRST_PROJECT)} />

        {FLOATING_TECH.map((key, index) => (
          <Drift
            key={key}
            at={ABOUT + 0.2}
            speed={LOGO_DRIFTS[index][0]}
            top={LOGO_DRIFTS[index][1]}
          >
            <Image
              src={TECH[key].logo}
              alt=""
              className="floating-logo"
              style={{ marginLeft: `${index * 10 + 1}vw` }}
            />
          </Drift>
        ))}

        <ParallaxLayer sticky={{ start: ABOUT, end: ABOUT + PINNED }}>
          <AboutDan />
        </ParallaxLayer>

        {PROJECTS.map((project, index) => {
          const start = FIRST_PROJECT + index * EACH_PROJECT;
          const pair = Object.keys(project.mockups).length === 2;
          return [
            ...["mobile", "tablet", "desktop", "laptop"]
              .filter((device) => project.mockups[device])
              .map((device) => (
                <Drift
                  key={`${project.title} ${device}`}
                  at={start + PINNED / 2}
                  top={0.36}
                  speed={DEVICE_SPEEDS[device]}
                >
                  <Image
                    src={project.mockups[device]}
                    alt={`${project.title} on a ${device === "mobile" ? "phone" : device}`}
                    className={`${pair ? "pair-" : ""}${device}-mockup`}
                    loading="lazy"
                  />
                </Drift>
              )),
            <ParallaxLayer
              key={project.title}
              sticky={{ start, end: start + PINNED }}
              className="pinned"
            >
              <div className="project-description">
                <ProjectTitle project={project} />
                <p className="project-text">{project.description}</p>
                <TechStack tech={project.tech} className="project-tech-stack" />
                <ProjectLinks project={project} />
              </div>
            </ParallaxLayer>,
          ];
        })}

        <ParallaxLayer offset={FOOTER}>
          <ContactLinks />
        </ParallaxLayer>
      </Parallax>
    </div>
  );
}

export default LandingDesktop;
