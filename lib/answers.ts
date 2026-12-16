import { getList } from "./get-list";
import type { Question } from "./questions";
import { shortName } from "./short-name";
import type { Item } from "./types";

export type Answer = Pick<Item, "display" | "image" | "flag" | "shape"> & { slug: string; name: string };

const PATIENCE = 5000;

/** The current number one for each question. One whose source is down or slow is left out. */
export async function answersTo(questions: Question[]): Promise<Answer[]> {
  const found = await Promise.all(questions.map(async ({ slug, list }): Promise<Answer[]> => {
    const data = await Promise.race([
      getList(list).catch((error): null => { console.error(slug, error); return null; }),
      new Promise<null>((done) => setTimeout(done, PATIENCE, null)),
    ]);
    const top = data?.items[0];
    return top ? [{ slug, name: shortName(top, slug), display: top.display, image: top.image, flag: top.flag, shape: top.shape }] : [];
  }));
  return found.flat();
}
