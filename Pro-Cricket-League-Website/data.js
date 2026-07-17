/* ============================================================
   PRO CRICKET LEAGUE — Team Data
   Colors below are sampled directly from each team's official
   jersey artwork (dominant pixel extraction), so every swatch
   shown on the site matches the real garment.
============================================================ */

const TEAMS = [
  {
    id: "griffins",
    name: "Gaziabad Griffins",
    short: "Griffins",
    city: "Ghaziabad",
    ground: "Griffins Arena, Ghaziabad",
    captain: "Captain — TBA",
    motto: "Guard The Skies.",
    description:
      "Forged in the industrial heart of Ghaziabad, the Griffins pair disciplined seam bowling with fearless top-order strokeplay. Their crest — a griffin standing watch — reflects a franchise built on defending totals and dominating the death overs.",
    colors: ["#102426", "#2C4A46", "#817556"],
    logo: "logos/griffins.webp",
    jersey: "jerseys/griffins.webp",
    video: "videos/griffins.mp4",
    poster: "videos/griffins-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Home Fortress: unbeaten in 3 of last 4 night fixtures",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "thunder",
    name: "Noida 78 Thunders",
    short: "Thunder",
    city: "Noida",
    ground: "Sector 78 Turf, Noida",
    captain: "Captain — TBA",
    motto: "Strike Without Warning.",
    description:
      "Noida 78 Thunders built their identity around raw pace and electric fielding. A raised fist and a bolt of lightning over the city skyline signal a squad that wants every innings to feel like a storm rolling through Sector 78.",
    colors: ["#2B122D", "#C2111B", "#7F6775"],
    logo: "logos/thunder.webp",
    jersey: "jerseys/thunder.webp",
    video: "videos/thunder.mp4",
    poster: "videos/thunder-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Fastest recorded delivery in pre-season trials",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "titans",
    name: "Electronics City Titans",
    short: "Titans",
    city: "Electronics City",
    ground: "Titan Arena, Electronics City",
    captain: "Captain — TBA",
    motto: "Built To Dominate.",
    description:
      "The Titans are a power-hitting outfit designed around long batting depth and crushing middle-overs momentum. A gladiator's helm on navy and gold runs through the kit as a mark of quiet, heavyweight authority out of Electronics City.",
    colors: ["#1B1D2B", "#544841", "#9D7B4E"],
    logo: "logos/titans.webp",
    jersey: "jerseys/titans.webp",
    video: "videos/titans.mp4",
    poster: "videos/titans-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Highest pre-season squad batting average",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "falcons",
    name: "Film City Falcons",
    short: "Falcons",
    city: "Film City",
    ground: "Falcon Nest, Film City",
    captain: "Captain — TBA",
    motto: "Dive. Strike. Soar.",
    description:
      "Film City Falcons play a sharp, opportunistic game built for chasing — reading the pitch, waiting for the moment, then closing fast. The burnt-orange falcon crest nods to the media hub they call home.",
    colors: ["#43231C", "#A23109", "#9B5E46"],
    logo: "logos/falcons.webp",
    jersey: "jerseys/falcons.webp",
    video: "videos/falcons.mp4",
    poster: "videos/falcons-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Best successful run-chase record in trial matches",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "knights",
    name: "Noida Extension Knights",
    short: "Knights",
    city: "Noida Extension",
    ground: "Knight's Court, Noida Extension",
    captain: "Captain — TBA",
    motto: "Honor The Charge.",
    description:
      "The Knights are built on discipline and patient, calculated aggression. A crowned helm in gold and deep purple stands for a squad that wins by controlling the tempo of the game, over after over.",
    colors: ["#1A0F42", "#56414D", "#C7861F"],
    logo: "logos/knights.webp",
    jersey: "jerseys/knights.webp",
    video: "videos/knights.mp4",
    poster: "videos/knights-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Deepest all-rounder roster in the league",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "giants",
    name: "Greater Noida Giants",
    short: "Giants",
    city: "Greater Noida",
    ground: "Giant's Colosseum, Greater Noida",
    captain: "Captain — TBA",
    motto: "Enter The Arena.",
    description:
      "The Greater Noida Giants are built for the big occasion — a spartan warrior on deep red and gold for a franchise that treats every fixture like a final.",
    colors: ["#331311", "#640505", "#9C663F"],
    logo: "logos/giants.webp",
    jersey: "jerseys/giants.webp",
    video: "videos/giants.mp4",
    poster: "videos/giants-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Most sixes hit across pre-season warm-ups",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "chargers",
    name: "Noida 135 Chargers",
    short: "Chargers",
    city: "Noida",
    ground: "Sector 135 Power Ground, Noida",
    captain: "Captain — TBA",
    motto: "Charge Forward.",
    description:
      "The Chargers are a front-foot, front-running side — a roaring lion crossed with a bolt of lightning over the Noida skyline for a franchise that likes to set the total rather than chase it.",
    colors: ["#322A1A", "#7D652C", "#DBA413"],
    logo: "logos/chargers.webp",
    jersey: "jerseys/chargers.webp",
    video: "videos/chargers.mp4",
    poster: "videos/chargers-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Highest team strike-rate in pre-season nets",
      "Squad Strength: 22 contracted players",
    ],
  },
  {
    id: "kings",
    name: "Noida 18 Kings",
    short: "Kings",
    city: "Noida",
    ground: "Kings Court, Sector 18, Noida",
    captain: "Captain — TBA",
    motto: "Rule The Chase.",
    description:
      "Noida 18 Kings circle a total and close in fast — a crowned lion on royal blue and gold for a squad built around aggressive death bowling and fielding that gives away nothing.",
    colors: ["#0E245C", "#0F46A3", "#A08654"],
    logo: "logos/kings.webp",
    jersey: "jerseys/kings.webp",
    video: "videos/kings.mp4",
    poster: "videos/kings-poster.webp",
    highlights: [
      "Founding Franchise of the League",
      "Most run-outs inflicted in trial matches",
      "Squad Strength: 22 contracted players",
    ],
  },
];

const SPONSORS = [
  "APEX", "NOVA", "ZENITH", "ORION", "VERTEX", "STRIDE", "HALO", "SUMMIT",
];
