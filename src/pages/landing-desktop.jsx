import { useRef, useState } from "react";
import { Parallax, ParallaxLayer } from "@react-spring/parallax";
import Image from "react-bootstrap/Image";

import AboutDan from "../components/about-dan/about-dan.component";
import ContactLinks from "../components/contact-links.component";
import Drift from "../components/drift.component";
import Hero from "../components/hero.component";
import DriftingDevice from "../components/projects/drifting-device.component";
import ProjectLinks from "../components/projects/project-links.component";
import ProjectTitle from "../components/projects/project-title.component";
import TechStack from "../components/tech-stack/tech-stack.component";
import { PROJECTS } from "../data/projects";
import { FLOATING_TECH, TECH } from "../data/tech";
import InWorld from "../world/in-world.component";
import World from "../world/world.component";

import "./landing-desktop.styles.css";

// Everything is placed by how far the page has been scrolled, in screens.
const ABOUT = 1;
const FIRST_PROJECT = 2.5;
const EACH_PROJECT = 1.5;
/** How long About and each project stay still. */
const PINNED = 0.6;
/** How far into a project its devices are all level, standing on the ground. */
const LEVEL = 0.25;
const FOOTER = FIRST_PROJECT + EACH_PROJECT * PROJECTS.length;

/** The world each part is in, run into just before it arrives. */
const STOPS = [
  { world: "start", from: 0 },
  ...PROJECTS.map(({ world }, index) => ({
    world,
    from: FIRST_PROJECT + index * EACH_PROJECT - 0.45,
  })),
  { world: "summit", from: FOOTER - 0.6 },
];

/** How fast each logo drifts, and how far down it is as its section arrives. */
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

/** How fast each device drifts past, from the back to the front. */
const DEVICE_SPEEDS = [
  ["tablet", 0.35],
  ["desktop", 0.1],
  ["mobile", 0.55],
  ["laptop", 0.8],
];

function LandingDesktop() {
  const parallax = useRef(null);
  const [playing, setPlaying] = useState(false);

  return (
    <World parallax={parallax} stops={STOPS} end={FOOTER} playing={playing}>
      <Parallax
        pages={FOOTER + 1}
        ref={parallax}
        // So the project links behind the devices can be clicked
        innerStyle={{ pointerEvents: "none" }}
      >
        <Hero playing={playing} onPlay={() => setPlaying(true)} />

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
          return [
            <ParallaxLayer
              key={project.title}
              sticky={{ start, end: start + PINNED }}
              className="pinned pinned-behind"
            >
              <InWorld world={project.world} className="project-description">
                <ProjectTitle project={project} />
                <p className="project-text">{project.description}</p>
                <TechStack tech={project.tech} className="project-tech-stack" />
                <ProjectLinks project={project} />
              </InWorld>
            </ParallaxLayer>,
            ...DEVICE_SPEEDS.filter(([device]) => project.mockups[device]).map(
              ([device, speed]) => (
                <Drift
                  key={`${project.title} ${device}`}
                  at={start + LEVEL}
                  top={0}
                  speed={speed}
                >
                  <DriftingDevice project={project} device={device} />
                </Drift>
              ),
            ),
          ];
        })}

        <ParallaxLayer offset={FOOTER}>
          <ContactLinks />
        </ParallaxLayer>
      </Parallax>
    </World>
  );
}

export default LandingDesktop;
