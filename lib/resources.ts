// Resources categories. The order here is the order on the Resources page.
export const CATEGORIES = [
  { slug: "getting-started", name: "Getting started", blurb: "Your first season: how scoring works, what to buy, and finding a club." },
  { slug: "nutrition", name: "Nutrition", blurb: "Everyday fueling, tournament-day food and hydration." },
  { slug: "making-weight", name: "Making weight", blurb: "Missouri's weight management program and how to change weight safely." },
  { slug: "workouts", name: "Workouts", blurb: "Strength, conditioning and mobility, in season and out." },
  { slug: "technique", name: "Technique", blurb: "Drills and breakdowns by position." },
  { slug: "equipment", name: "Equipment", blurb: "Shoes, headgear, hair covers and what goes in the bag." },
  { slug: "health", name: "Health and recovery", blurb: "Skin infections, concussions, sleep and injuries." },
  { slug: "mental-game", name: "Mental game", blurb: "Nerves, confidence and coming back from a loss." },
  { slug: "college", name: "College and recruiting", blurb: "NCAA eligibility, women's college programs and contacting coaches." },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];
export const category = (slug?: string | null) => CATEGORIES.find((c) => c.slug === slug) ?? null;

export const NEWS_TABS = [
  { slug: "girls", name: "Girls" },
  { slug: "missouri", name: "Missouri" },
  { slug: "wrestling", name: "Around wrestling" },
] as const;

// Shown at the end of every Nutrition and Making weight article.
export const SAFETY_NOTE =
  "Rapid weight loss, skipping meals and dehydrating to make weight are dangerous and against MSHSAA rules. If eating or weight is causing you stress, talk to your athletic trainer, school nurse, a doctor or a parent. The National Alliance for Eating Disorders helpline (1-866-662-1235) offers free support.";
