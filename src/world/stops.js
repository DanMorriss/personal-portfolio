import { PROJECTS } from "../data/projects";

/** How long before each part arrives its world is run into, in screens. */
const BEFORE_PROJECT = 0.45;
const BEFORE_FOOTER = 0.6;

/** A project's links, each with the word on its block. */
const linksOf = ({ title, site, code }) =>
  [
    { word: "VISIT", href: site, label: `Visit ${title}` },
    { word: "CODE", href: code, label: `Code for ${title}` },
  ].filter(({ href }) => href);

/**
 * The world each part of the page is in, for a World's `stops`, from the screens the first
 * project and the footer are at, and how many each project takes.
 */
export const makeStops = (first, each, footer) => [
  { world: "start", from: 0 },
  ...PROJECTS.map((project, index) => {
    const start = first + index * each;
    return {
      world: project.world,
      from: start - BEFORE_PROJECT,
      start,
      links: linksOf(project),
    };
  }),
  { world: "summit", from: footer - BEFORE_FOOTER },
];
