import { format } from "../format";
import type { SourceResult } from "../types";
import { getJson } from "./http";

type Coin = {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number | null;
  market_cap: number | null;
  price_change_percentage_24h: number | null;
};

export async function fetchCoins() {
  const coins: Coin[] = [];
  for (const page of [1, 2]) {
    coins.push(
      ...(await getJson<Coin[]>(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=${page}`,
      )),
    );
  }
  return coins;
}

export async function cryptocurrencies(): Promise<SourceResult> {
  const items = (await fetchCoins())
    .filter((c) => c.market_cap)
    .map((c) => {
      const price = c.current_price?.toLocaleString("en-US", { maximumSignificantDigits: 6 });
      const change = c.price_change_percentage_24h;
      return {
        name: c.name,
        value: c.market_cap!,
        display: format(c.market_cap!, "usd"),
        detail: [
          c.symbol.toUpperCase(),
          price && `$${price}`,
          change != null && `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(1)}% in 24h`,
        ].filter(Boolean).join(" · "),
        image: c.image,
        url: `https://www.coingecko.com/en/coins/${c.id}`,
      };
    });
  return { items, source: { name: "CoinGecko", url: "https://www.coingecko.com" }, note: "Ranked by market value, not by price." };
}
