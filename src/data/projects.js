import barbershopDesktop from "../public/images/projects/barbershop-desktop.png";
import barbershopLaptop from "../public/images/projects/barbershop-laptop.png";
import barbershopMobile from "../public/images/projects/barbershop-mobile.png";
import barbershopTablet from "../public/images/projects/barbershop-tablet.png";
import familyHubDesktop from "../public/images/projects/family-hub-desktop.webp";
import familyHubLaptop from "../public/images/projects/family-hub-laptop.webp";
import familyHubMobile from "../public/images/projects/family-hub-mobile.webp";
import familyHubTablet from "../public/images/projects/family-hub-tablet.webp";
import highlightsDesktop from "../public/images/projects/highlights-desktop.png";
import highlightsLaptop from "../public/images/projects/highlights-laptop.png";
import highlightsMobile from "../public/images/projects/highlights-mobile.png";
import highlightsTablet from "../public/images/projects/highlights-tablet.png";
import loopClip from "../public/images/projects/loop-workouts-clip.webp";
import loopDesktop from "../public/images/projects/loop-workouts-desktop.webp";
import loopLaptop from "../public/images/projects/loop-workouts-laptop.webp";
import loopMobile from "../public/images/projects/loop-workouts-mobile.webp";
import loopTablet from "../public/images/projects/loop-workouts-tablet.webp";
import playhouseDesktop from "../public/images/projects/playhouse-desktop.webp";
import playhouseLaptop from "../public/images/projects/playhouse-laptop.webp";
import playhouseMobile from "../public/images/projects/playhouse-mobile.webp";
import playhouseTablet from "../public/images/projects/playhouse-tablet.webp";
import retroDesktop from "../public/images/projects/retro-mashup-mayhem-desktop.png";
import retroLaptop from "../public/images/projects/retro-mashup-mayhem-laptop.png";

/**
 * The projects, in the order they're shown. To add one, add it here: both layouts follow.
 *
 * - `world`: what's run through behind it, from world/worlds.js.
 * - `tech`: keys from tech.js.
 * - `site` and `code`: leave one out and its button isn't shown.
 * - `mockups`: any of desktop, laptop, tablet and mobile. A phone shows `mobile`, or `laptop`
 *   if there isn't one.
 * - `clip`: optional, ten frames of the phone's app running, one above the other.
 */
export const PROJECTS = [
  {
    title: "Loop Workouts",
    world: "gym",
    kind: "Workout Timer App",
    description:
      "A workout timer that remembers what you lifted. It runs the whole workout, reps and rests included, then shows you what to beat next time. It works offline, syncs between devices and has a 3D demo for every built-in exercise. Free while in beta.",
    tech: ["angular", "typescript", "tailwind", "supabase", "threejs", "git"],
    site: "https://loopworkouts.com",
    mockups: {
      desktop: loopDesktop,
      laptop: loopLaptop,
      tablet: loopTablet,
      mobile: loopMobile,
    },
    clip: loopClip,
  },
  {
    title: "The Marlborough Playhouse",
    world: "play",
    kind: "Play Café Website",
    description:
      "A playful website for an indoor play café in Marlborough. Events come straight from the café's booking system, so they're always up to date, and you can book without leaving the site.",
    tech: ["angular", "typescript", "tailwind", "html", "css", "git"],
    site: "https://themarlboroughplayhouse.com",
    code: "https://github.com/DanMorriss/TheMarlboroughPlayhouseDemo",
    mockups: {
      desktop: playhouseDesktop,
      laptop: playhouseLaptop,
      tablet: playhouseTablet,
      mobile: playhouseMobile,
    },
  },
  {
    title: "Family Hub",
    world: "kitchen",
    kind: "Household Planner",
    description:
      "Plan a week of meals from your own recipes and get one shopping list, sorted by aisle. The family's todos and bills live there too, shared between everyone's phones.",
    tech: ["angular", "typescript", "supabase", "html", "css", "git"],
    site: "https://meal-planner-six-ochre.vercel.app",
    code: "https://github.com/DanMorriss/family-hub",
    mockups: {
      desktop: familyHubDesktop,
      laptop: familyHubLaptop,
      tablet: familyHubTablet,
      mobile: familyHubMobile,
    },
  },
  {
    title: "Retro Mashup Mayhem",
    world: "neon",
    kind: "Classic Platform Game",
    description:
      "Pixel art, synthesised sound effects and tricky platforming that hark back to the golden age of arcade games, with lost heroes to rescue and trophies to collect. Winner of a Code Institute hackathon.",
    tech: ["javascript", "kaboom", "html", "css", "git"],
    site: "https://retro-mashup-mayhem.netlify.app",
    code: "https://github.com/DanMorriss/Retro-Mashup-Mayhem",
    mockups: { desktop: retroDesktop, laptop: retroLaptop },
  },
  {
    title: "Nick's Barbershop",
    world: "barber",
    kind: "Website & Booking System",
    description:
      "Customers can book, edit and cancel their own appointments, with confirmation by email. Barbers have an admin panel to manage the day and contact customers.",
    tech: ["python", "django", "postgresql", "bootstrap", "cloudinary", "git"],
    code: "https://github.com/DanMorriss/nialls-barbershop",
    mockups: {
      desktop: barbershopDesktop,
      laptop: barbershopLaptop,
      tablet: barbershopTablet,
      mobile: barbershopMobile,
    },
  },
  {
    title: "Highlights",
    world: "seaside",
    kind: "Social Network",
    description:
      "A photo sharing platform for the best moment of your day. Inspired by the Five Minute Journal, it lets you share your highlights and connect with others.",
    tech: ["react", "python", "rest", "postgresql", "bootstrap", "cloudinary"],
    code: "https://github.com/DanMorriss/highlights",
    mockups: {
      desktop: highlightsDesktop,
      laptop: highlightsLaptop,
      tablet: highlightsTablet,
      mobile: highlightsMobile,
    },
  },
];
