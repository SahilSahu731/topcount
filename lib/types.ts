export type Item = {
  name: string;
  value: number;
  /** Value as shown to people, e.g. "$926.9B" */
  display: string;
  detail?: string;
  country?: string;
  /** ISO 3166 two-letter code, used for the flag */
  flag?: string;
  image?: string;
  shape?: "photo" | "wide" | "tall" | "logo";
  /** Page naming the photo's author and licence */
  credit?: string;
  url?: string;
};

export type SourceResult = {
  items: Item[];
  source: { name: string; url: string };
  note?: string;
  /** The source's own order is final, so do not sort by value */
  ordered?: boolean;
  /** Photos could not be loaded, so try again soon */
  incomplete?: boolean;
};

export type ListData = SourceResult & { fetchedAt: string };

export const SIZES = [2, 3, 5, 10, 20, 50, 100, 500] as const;
