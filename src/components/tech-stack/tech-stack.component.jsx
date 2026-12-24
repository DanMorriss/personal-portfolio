import Image from "react-bootstrap/Image";
import Tippy from "@tippyjs/react";
import { TECH } from "../../data/tech";

/** The logos of what a project is built with, each named when it's pointed at. */
const TechStack = ({ tech, className }) => (
  <div className={className}>
    {tech.map((key) => (
      <Tippy key={key} content={TECH[key].name} animation="scale">
        <Image src={TECH[key].logo} alt={TECH[key].name} />
      </Tippy>
    ))}
  </div>
);

export default TechStack;
