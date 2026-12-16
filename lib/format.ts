export type Unit = "usd" | "eur" | "count" | "metres" | "km" | "km2" | "years" | "percent" | "tonnes";

const UNITS: [number, string][] = [[1e12, "T"], [1e9, "B"], [1e6, "M"]];

function compact(n: number) {
  for (const [size, suffix] of UNITS) {
    if (n >= size) {
      const scaled = n / size;
      return Number(scaled.toFixed(scaled >= 100 ? 1 : 2)) + suffix;
    }
  }
  return Math.round(n).toLocaleString("en-US");
}

export function format(value: number, unit: Unit) {
  switch (unit) {
    case "usd":
      return "$" + compact(value);
    case "eur":
      return "€" + compact(value);
    case "count":
      return compact(value);
    case "metres":
      return value.toLocaleString("en-US") + " m";
    case "km":
      return value.toLocaleString("en-US") + " km";
    case "percent":
      return value.toFixed(1) + "%";
    case "tonnes":
      return compact(value) + " t";
    case "km2":
      return Math.round(value).toLocaleString("en-US") + " km²";
    case "years":
      return value.toFixed(1) + " years";
  }
}
