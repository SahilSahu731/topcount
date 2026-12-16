import { PLATFORMS, type Platform, type Tool } from "@/lib/tools";
import { Pick } from "./pick";

const BUDGETS = [["any", "Any price"], ["plan", "Free plan"], ["free", "Free"]] as const;
const DEVICES: [Platform | "any", string][] = [["any", "Any device"], ...PLATFORMS.map((p): [Platform, string] => [p, p])];

export type Needs = { device: Platform | "any"; budget: (typeof BUDGETS)[number][0] };
export const ANYTHING: Needs = { device: "any", budget: "any" };
export const fits = (t: { platforms: Tool["platforms"]; price: Tool["price"] }, { device, budget }: Needs) =>
  (device === "any" || t.platforms.includes(device)) && (budget === "any" || t.price === "Free" || (budget === "plan" && t.price === "Free plan"));

/** The device and price filters. */
export const NeedsMenus = ({ needs, onChange }: { needs: Needs; onChange: (n: Needs) => void }) => (
  <div className="needs-menus">
    <Pick label="Device" options={DEVICES.map(([value, label]) => ({ value, label, device: value === "any" ? undefined : value }))} value={needs.device} set={needs.device !== "any"} onChange={(device) => onChange({ ...needs, device })} />
    <Pick label="Price" options={BUDGETS.map(([value, label]) => ({ value, label }))} value={needs.budget} set={needs.budget !== "any"} onChange={(budget) => onChange({ ...needs, budget })} />
  </div>
);
