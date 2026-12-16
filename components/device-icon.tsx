import type { Platform } from "@/lib/tools";

const SHAPES: Record<Platform, string> = {
  Windows: "M3 5h18v11H3zM9 20h6M12 16v4",
  Mac: "M5 5h14v10H5zM2 19h20",
  Linux: "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
  Web: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",
  Phone: "M7 2.5h10v19H7zM11 18.5h2",
};
export const DeviceIcon = ({ of }: { of: Platform }) => <svg className="line-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d={SHAPES[of]} /></svg>;
