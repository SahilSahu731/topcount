import type { CategoryId } from "@/lib/lists";
import { logoUrl } from "@/lib/tools";
import { Pic } from "./pic";

export const Logos = ({ sites }: { sites: string[] }) => <span className="stack">{sites.map((s) => <span key={s}><Pic src={logoUrl(s)} lazy /></span>)}</span>;

const SHAPES: Record<CategoryId, string> = {
  live: "M2 12h4l3-8 5 16 3-8h5",
  cinema: "M3 6h18v12H3zM8 6v12M16 6v12M3 12h5M16 12h5",
  sport: "M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v5M8 20h8",
  tech: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  places: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c6 6 6 12 0 18M12 3c-6 6-6 12 0 18",
  records: "M3 8l4 4 5-7 5 7 4-4-2 11H5z",
};

/** A line drawing for one subject of the world rankings. */
export const SubjectIcon = ({ id }: { id: CategoryId }) => <span className="subject"><svg className="line-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={SHAPES[id]} /></svg></span>;
