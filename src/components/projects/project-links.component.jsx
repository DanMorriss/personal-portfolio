import { useContext } from "react";
import Button from "react-bootstrap/Button";

import { Struck } from "../../world/struck";

/** The buttons under a project: see it, and see how it's made. */
const ProjectLinks = ({ project: { title, site, code } }) => {
  const struck = useContext(Struck);
  const lit = (href) => (href === struck ? " struck" : "");
  return (
    <div className="project-links">
      {site && (
        <Button
          className={`contact-button${lit(site)}`}
          href={site}
          target="_blank"
          rel="noreferrer"
          aria-label={`Visit ${title}`}
        >
          VISIT <i className="fa-solid fa-arrow-right"></i>
        </Button>
      )}
      {code && (
        <Button
          className={`cv-button${lit(code)}`}
          href={code}
          target="_blank"
          rel="noreferrer"
          aria-label={`Code for ${title}`}
        >
          <i className="fa-brands fa-github"></i> CODE
        </Button>
      )}
    </div>
  );
};

export default ProjectLinks;
