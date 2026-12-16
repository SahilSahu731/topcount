import { ImageResponse } from "next/og";
import { Logo } from "@/components/logo";

export const SHARE_SIZE = { width: 1200, height: 630 };

let font: Promise<ArrayBuffer | undefined> | undefined;
/** The site's typeface, in a format the image renderer reads. Its built-in font is used if this fails. */
function siteFont() {
  font ??= (async () => {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@700", { signal: AbortSignal.timeout(5000) })).text();
    const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) throw new Error("no font file offered");
    return (await fetch(url, { signal: AbortSignal.timeout(5000) })).arrayBuffer();
  })().catch((error) => {
    console.error("Share image font:", error);
    font = undefined;
    return undefined;
  });
  return font;
}

/** Card shown when a link is shared: a title, and a list's top 3 when there is one. */
export async function shareImage({ title, rows = [] }: { title: string; rows?: { name: string; display: string }[] }) {
  const data = await siteFont();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#15110c", color: "#fff", letterSpacing: "-0.03em" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "44px 56px 0", fontSize: 38 }}>
          <Logo size={60} light />
          TopCount
        </div>
        <div style={{ display: "flex", margin: rows.length ? "22px 56px 0" : "auto 56px 56px", fontSize: rows.length ? (title.length > 25 ? 60 : 78) : 132, lineHeight: 1, textWrap: "balance" }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, margin: rows.length ? "auto 40px 36px" : 0 }}>
          {rows.map((row, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 96, padding: "0 36px", background: ["#f7f1e4", "#3d3326", "#2a2218"][i], color: i ? "#fff" : "#15110c", fontSize: 42, borderRadius: 30 }}>
              <div style={{ display: "flex" }}>{`${i + 1}  ${row.name.length > 34 ? `${row.name.slice(0, 33)}…` : row.name}`}</div>
              <div style={{ display: "flex" }}>{row.display}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...SHARE_SIZE, headers: { "cache-control": "public, max-age=3600" }, fonts: data ? [{ name: "Instrument Sans", data, weight: 700, style: "normal" }] : undefined },
  );
}
