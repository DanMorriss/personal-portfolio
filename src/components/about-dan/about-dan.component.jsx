import Image from "react-bootstrap/Image";
import Tippy from "@tippyjs/react";
import Button from "react-bootstrap/Button";

import "./about-dan.styles.css";

import { PROFILE } from "../../data/profile";

const AboutDan = () => {
  return (
    <div className="about-container">
      <div className="about-card">
        <div className="avatar-and-links-container">
          <Image
            src={PROFILE.avatar}
            roundedCircle
            className="dan-image"
            alt="Dan"
          />
          <div className="links-container">
            <Tippy content="GitHub">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <i className="fa-brands fa-github flicker-1"></i>
              </a>
            </Tippy>
            <Tippy content="LinkedIn">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <i className="fa-brands fa-linkedin flicker-3"></i>
              </a>
            </Tippy>
          </div>
        </div>

        <div>
          {PROFILE.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className="d-flex">
            <Button
              className="contact-button"
              href={PROFILE.email}
            >
              CONTACT ME HERE <i className="fa-solid fa-arrow-right"></i>
            </Button>
            <Button className="cv-button" href={PROFILE.cv} target="_blank">
              <i className="fa-solid fa-file-arrow-down"></i> DOWNLOAD CV
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutDan;
