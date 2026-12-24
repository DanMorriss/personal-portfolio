import Button from "react-bootstrap/Button";

/** The buttons under a project: see it, and see how it's made. */
const ProjectLinks = ({ project: { title, site, code } }) => (
  <div className="project-links">
    {site && (
      <Button
        className="contact-button"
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
        className="cv-button"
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

export default ProjectLinks;
