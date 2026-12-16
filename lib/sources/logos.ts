import { unstable_cache } from "next/cache";
import { logoUrl } from "../tools";
import type { SourceResult } from "../types";

const SITES: Record<string, string> = {
  Apple: "apple.com", Alphabet: "google.com", Google: "google.com", Samsung: "samsung.com", "Samsung Electronics": "samsung.com", Foxconn: "foxconn.com", Microsoft: "microsoft.com",
  Amazon: "amazon.com", Meta: "meta.com", "Meta Platforms": "meta.com", Nvidia: "nvidia.com", "Jingdong": "jd.com", "JD.com": "jd.com", Alibaba: "alibaba.com", "Alibaba Group": "alibaba.com",
  Huawei: "huawei.com", Tencent: "tencent.com", Dell: "dell.com", "Dell Technologies": "dell.com", Sony: "sony.com", Hitachi: "hitachi.com", Lenovo: "lenovo.com", IBM: "ibm.com",
  Intel: "intel.com", HP: "hp.com", "HP Inc.": "hp.com", Panasonic: "panasonic.com", "LG Electronics": "lg.com", Accenture: "accenture.com", Cisco: "cisco.com", "Cisco Systems": "cisco.com", Oracle: "oracle.com",
  Broadcom: "broadcom.com", Qualcomm: "qualcomm.com", Xiaomi: "mi.com", ByteDance: "bytedance.com", "SK Hynix": "skhynix.com", Quanta: "quantatw.com", "Quanta Computer": "quantatw.com", Pegatron: "pegatroncorp.com",
  "Midea Group": "midea.com", Compal: "compal.com", Wistron: "wistron.com", Netflix: "netflix.com", Tesla: "tesla.com", Salesforce: "salesforce.com", SAP: "sap.com", AMD: "amd.com", Micron: "micron.com", "Micron Technology": "micron.com",
  Fujitsu: "fujitsu.com", Mitsubishi: "mitsubishielectric.com", "Mitsubishi Electric": "mitsubishielectric.com", "Tata Consultancy Services": "tcs.com", Baidu: "baidu.com", NetEase: "netease.com", PDD: "pddholdings.com", "PDD Holdings": "pddholdings.com",
  "Tech Data": "tdsynnex.com", "TD Synnex": "tdsynnex.com", Uber: "uber.com", Meituan: "meituan.com", Siemens: "siemens.com", "HP Inc": "hp.com", LG: "lg.com", SMIC: "smics.com", "Hewlett Packard Enterprise": "hpe.com", Toshiba: "toshiba.com", Ericsson: "ericsson.com", Nokia: "nokia.com", Canon: "canon.com", Flex: "flex.com", Jabil: "jabil.com", Luxshare: "luxshare-ict.com",
};

/** Logos from Wikimedia Commons for companies whose sites only offer a tiny icon. */
const COMMONS: Record<string, string> = { Cisco: "Cisco_logo_blue_2016.svg", "SK Hynix": "SK_Hynix.svg", Wistron: "Wistron_logo.svg", "Quanta Computer": "Quanta_Computer_logo.svg", "Midea Group": "Midea.svg", Oracle: "Oracle_logo.svg" };
const OWN: Record<string, string> = {
  Nvidia: "https://avatars.githubusercontent.com/u/1728152?s=200&v=4", Intel: "https://avatars.githubusercontent.com/u/17888862?s=200&v=4", Lenovo: "https://avatars.githubusercontent.com/u/13356730?s=200&v=4",
  Meta: "https://avatars.githubusercontent.com/u/69631?s=200&v=4", "Meta Platforms": "https://avatars.githubusercontent.com/u/69631?s=200&v=4",
};
const companyLogo = (name: string) => OWN[name] ?? (COMMONS[name] ? `https://commons.wikimedia.org/wiki/Special:FilePath/${COMMONS[name]}?width=250` : SITES[name] && logoUrl(SITES[name]));

/** Adds company logos. A company not listed above keeps its flag. */
export const withLogos = (result: SourceResult): SourceResult => ({
  ...result,
  items: result.items.map((i) => ({ ...i, image: companyLogo(i.name), shape: "logo" as const })),
});

/** A channel's own picture from its YouTube page. They rarely change, so each is kept for 30 days. */
const channelPicture = unstable_cache(async (url: string) => {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0", "accept-language": "en" }, signal: AbortSignal.timeout(8000), cache: "no-store" });
  const src = res.ok && (await res.text()).match(/og:image" content="(https:\/\/yt3[^"]+)"/)?.[1];
  if (!src) throw new Error(`YouTube answered ${res.status} without a picture`);
  return src.replace(/=s\d+/, "=s240");
}, ["channel-picture"], { revalidate: 30 * 86400 });

/** After this many failures YouTube is taken to be refusing, so a page never waits for a hundred of them. */
const ENOUGH_FAILURES = 4;

/** Adds channel pictures, a few at a time. Those that fail are tried again soon. */
export async function withChannelPictures(result: SourceResult): Promise<SourceResult> {
  const items = [...result.items];
  let failures = 0;
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let i = next++; i < items.length && failures < ENOUGH_FAILURES; i = next++) {
      const { image, url } = items[i];
      if (image || !url?.includes("youtube.com/channel/")) continue;
      try {
        items[i] = { ...items[i], image: await channelPicture(url), shape: "photo" };
      } catch (error) {
        failures++;
        console.error(items[i].name, error instanceof Error ? error.message : error);
      }
    }
  }));
  return { ...result, items, incomplete: result.incomplete || failures > 0 };
}
