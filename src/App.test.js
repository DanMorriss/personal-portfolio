import { PROJECTS } from "./data/projects";
import { TECH, FLOATING_TECH } from "./data/tech";

test("every project has a link, a picture and technologies we have logos for", () => {
  for (const { title, site, code, mockups, tech } of PROJECTS) {
    expect([title, Boolean(site ?? code)]).toEqual([title, true]);
    expect(mockups.mobile ?? mockups.laptop).toBeTruthy();
    expect(tech.filter((key) => !TECH[key])).toEqual([]);
  }
  expect(FLOATING_TECH.filter((key) => !TECH[key])).toEqual([]);
});
