import Tippy from "@tippyjs/react";
import { PROFILE } from "../data/profile";

const LINKS = [
  { label: "Email me", icon: "fa-solid fa-envelope", href: PROFILE.email },
  { label: "Download my CV", icon: "fa-solid fa-file-arrow-down", href: PROFILE.cv },
  { label: "GitHub", icon: "fa-brands fa-github", href: PROFILE.github },
  { label: "LinkedIn", icon: "fa-brands fa-linkedin", href: PROFILE.linkedin },
];

/** The big icons the page ends on. */
const ContactLinks = () => (
  <footer className="footer">
    <h2>Say hello</h2>
    <div className="footer-links">
      {LINKS.map(({ label, icon, href }, index) => (
        <Tippy key={label} content={label}>
          <a href={href} target="_blank" rel="noreferrer" aria-label={label}>
            <i className={`${icon} flicker-${index + 1}`}></i>
          </a>
        </Tippy>
      ))}
    </div>
  </footer>
);

export default ContactLinks;
