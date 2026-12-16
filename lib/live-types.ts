export type Side = { name: string; score: string; logo?: string };
export type Match = {
  id: string;
  sport: "Football" | "Cricket";
  league: string;
  start: string;
  /** playing = ball in play now; paused = started but not being played, such as overnight in a Test */
  state: "playing" | "paused" | "soon" | "done";
  status: string;
  sides: Side[];
  url: string;
};
export type Coin = { id: string; name: string; price: number; open: number; line: number[] };
export type Quake = { magnitude: number; place: string; time: number; url: string };

type Part<T> = { data: T; at: number };
/** Each part keeps its own time, so a stalled source cannot pass as fresh. */
export type LiveData = { matches?: Part<Match[]>; coins?: Part<Coin[]>; players?: Part<number>; quake?: Part<Quake> };
