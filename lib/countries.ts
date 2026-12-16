// Country name -> ISO code, built from the names that ship with Node.
const codes = new Map<string, string>();
const names = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const A = 65;
for (let i = 0; i < 26; i++) {
  for (let j = 0; j < 26; j++) {
    const code = String.fromCharCode(A + i, A + j);
    const name = names.of(code);
    // Skip retired codes such as BU (Burma), which share a name with the current one.
    if (new Intl.Locale(`und-${code}`).region !== code) continue;
    if (name && !codes.has(name.toLowerCase())) codes.set(name.toLowerCase(), code);
  }
}
for (const [name, code] of [
  ["hong kong", "HK"], ["macau", "MO"], ["turkey", "TR"], ["czech republic", "CZ"],
  ["united states", "US"], ["united kingdom", "GB"], ["germany", "DE"], ["france", "FR"],
  ["russia", "RU"], ["vietnam", "VN"], ["myanmar", "MM"], ["finland", "FI"], ["myanmar (burma)", "MM"], ["great britain", "GB"], ["dr congo", "CD"], ["democratic republic of the congo", "CD"], ["congo", "CG"],
  ["ivory coast", "CI"], ["ir iran", "IR"], ["korea republic", "KR"], ["korea dpr", "KP"], ["china pr", "CN"], ["usa", "US"], ["us", "US"],
  ["türkiye", "TR"], ["côte d'ivoire", "CI"], ["cabo verde", "CV"], ["republic of ireland", "IE"], ["bosnia and herzegovina", "BA"], ["trinidad and tobago", "TT"], ["czechia", "CZ"], ["netherlands", "NL"], ["hong kong sar", "HK"], ["vatican", "VA"],
  ["england", "GB-ENG"], ["scotland", "GB-SCT"], ["wales", "GB-WLS"], ["northern ireland", "GB-NIR"],
  ["eswatini (swaziland)", "SZ"], ["st. kitts and nevis", "KN"],
]) codes.set(name, code);

export function countryCode(name?: string) {
  if (!name) return undefined;
  const full = name.trim().toLowerCase();
  if (codes.has(full)) return codes.get(full);
  if (/,| and /.test(full)) return undefined; // several countries: no single flag fits
  const first = full.split("/")[0].trim();
  return codes.get(first) ?? codes.get(first.replace(/\s*\(.*$/, ""));
}
