import { answersTo } from "@/lib/answers";
import { QUESTIONS } from "@/lib/questions";

export const revalidate = 300;

/** Answers for the top bar's menu, which is on pages that are built ahead of time. */
export const GET = async () => Response.json(await answersTo(QUESTIONS));
