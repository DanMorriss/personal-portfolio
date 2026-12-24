/** A project's name, linked to the site or, if it's no longer hosted, its code. */
const ProjectTitle = ({ project: { title, kind, site, code } }) => (
  <>
    <h2 className="project-name">
      <a
        href={site ?? code}
        target="_blank"
        rel="noreferrer"
        className="project-title-link"
      >
        <span className="project-title flicker-1">{title}</span>
      </a>
    </h2>
    <p className="project-kind">{kind}</p>
  </>
);

export default ProjectTitle;
