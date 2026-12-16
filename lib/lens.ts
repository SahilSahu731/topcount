import type { Lens } from "./tools";

export const LENS: Record<Lens, { tab: string; unit: string; row: string; about: string }> = {
  best: { tab: "Overall", unit: "TopCount score", row: "out of 100", about: "Our score out of 100: store ratings count for 40, how many people use it for 35, price for 15 and devices for 10." },
  rated: { tab: "Best rated", unit: "Store rating", row: "out of 5", about: "Average of the US ratings on Google Play and the App Store. Apps with few ratings are pulled towards 4.3." },
  phone: { tab: "Phone downloads", unit: "Android downloads", row: "downloads", about: "All-time Android downloads worldwide, rounded by Google Play. Ties go to the app with more ratings." },
  web: { tab: "Website rank", unit: "World website rank", row: "website in the world", about: "How popular each tool's website is in the world today, on any device. A lower number is better." },
  mac: { tab: "Mac installs", unit: "Mac installs this month", row: "installs", about: "New installs through Homebrew in the last 30 days, mostly by developers." },
};
