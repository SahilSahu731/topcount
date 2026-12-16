import type { Trend } from "@/lib/tool-stats";
import { logoUrl } from "@/lib/tools";
import { Pic } from "./pic";

export const ToolLogo = ({ site }: { site: string }) => <span className="avatar avatar-logo tool-logo"><Pic src={logoUrl(site)} lazy /></span>;

export const TrendTag = ({ trend }: { trend: Trend }) =>
  trend === "steady" ? null : <span className={`trend ${trend}`}>{trend === "rising" ? "Rising" : "Falling"}</span>;
