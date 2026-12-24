import { useRef, useState } from "react";
import { Parallax, ParallaxLayer } from "@react-spring/parallax";
import Button from "react-bootstrap/Button";
import Image from "react-bootstrap/Image";

import ContactLinks from "../components/contact-links.component";
import Drift from "../components/drift.component";
import Hero from "../components/hero.component";
import ProjectLinks from "../components/projects/project-links.component";
import ProjectTitle from "../components/projects/project-title.component";
import SingleDevice from "../components/projects/single-device.component";
import TechStack from "../components/tech-stack/tech-stack.component";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { FLOATING_TECH, TECH } from "../data/tech";
import InWorld from "../world/in-world.component";
import World from "../world/world.component";

import "./landing-mobile.styles.css";

// Everything is placed by how far the page has been scrolled, in screens.
const FIRST_PROJECT = 2.5;
const EACH_PROJECT = 2;
/** How long a project's name stays at the top while the rest goes by under it. */
const PINNED = 0.9;
const FOOTER = FIRST_PROJECT + EACH_PROJECT * PROJECTS.length + 0.1;

/** The world each part is in, run into just before it arrives. */
const STOPS = [
  { world: "start", from: 0 },
  ...PROJECTS.map(({ world }, index) => ({
    world,
    from: FIRST_PROJECT + index * EACH_PROJECT - 0.45,
  })),
  { world: "summit", from: FOOTER - 0.6 },
];

/** Each logo's speed, and its place on the screen halfway to About. */
const LOGO_DRIFTS = [
  [1.1, 0.06, 4],
  [0.5, 0.6, 8],
  [1.4, 0.22, 26],
  [0.8, 0.42, 14],
  [0.2, 0.4, 42],
  [0.3, 0.68, 56],
  [0.1, 0.52, 58],
  [0.6, 0.36, 72],
  [0.7, 0.14, 76],
  [0.3, 0.56, 80],
];

function LandingMobile() {
  const parallax = useRef(null);
  const [playing, setPlaying] = useState(false);

  return (
    <World parallax={parallax} stops={STOPS} end={FOOTER} playing={playing}>
      <Parallax pages={FOOTER + 1} ref={parallax}>
        <Hero playing={playing} onPlay={() => setPlaying(true)} />

        {FLOATING_TECH.map((key, index) => {
          const [speed, top, left] = LOGO_DRIFTS[index];
          return (
            <Drift key={key} at={0.5} speed={speed} top={top}>
              <Image
                src={TECH[key].logo}
                alt=""
                className="floating-logo-sm"
                style={{ marginLeft: `${left}vw` }}
              />
            </Drift>
          );
        })}

        <ParallaxLayer offset={1} speed={1}>
          <Image
            src={PROFILE.avatar}
            roundedCircle
            className="dan-image-sm mb-3"
            alt="Dan"
          />
          <div className="links-container-sm mb-3">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <i className="fa-brands fa-github flicker-1"></i>
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <i className="fa-brands fa-linkedin flicker-3"></i>
            </a>
            <div className="contact-buttons-sm mt-3">
              <Button className="contact-button-sm" href={PROFILE.email}>
                CONTACT <i className="fa-solid fa-arrow-right"></i>
              </Button>
              <Button className="cv-button-sm" href={PROFILE.cv} target="_blank">
                <i className="fa-solid fa-file-arrow-down"></i> CV
              </Button>
            </div>
          </div>
          <div className="about-text-sm">
            {PROFILE.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </ParallaxLayer>

        {PROJECTS.map((project, index) => {
          const start = FIRST_PROJECT + index * EACH_PROJECT;
          return [
            <Drift
              key={`${project.title} mockup`}
              at={start + PINNED}
              top={0.2}
              speed={0.1}
            >
              <SingleDevice project={project} />
            </Drift>,
            <Drift
              key={`${project.title} text`}
              at={start}
              top={0.2}
              speed={0.3}
            >
              <InWorld
                world={project.world}
                className="project-description-sm"
              >
                <p>{project.description}</p>
                <TechStack
                  tech={project.tech}
                  className="project-tech-stack-sm"
                />
                <ProjectLinks project={project} />
              </InWorld>
            </Drift>,
            <ParallaxLayer
              key={project.title}
              sticky={{ start, end: start + PINNED }}
              className="pinned"
            >
              <InWorld world={project.world} className="project-title-sm">
                <ProjectTitle project={project} />
              </InWorld>
            </ParallaxLayer>,
          ];
        })}

        <ParallaxLayer offset={FOOTER}>
          <ContactLinks />
        </ParallaxLayer>
      </Parallax>
    </World>
  );
}

export default LandingMobile;
