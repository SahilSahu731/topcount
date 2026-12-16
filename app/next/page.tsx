import { permanentRedirect } from "next/navigation";

/** Skills come first. Each topic has its own page. */
export default function Next() {
  permanentRedirect("/next/skill");
}
