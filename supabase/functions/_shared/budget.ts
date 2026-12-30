// Money is taken before a call and corrected after. No model call without it.
import { type Message, maxReplyTokens, textOf } from "./model.ts";
import { type Admin, check } from "./http.ts";

export type Prices = { priceIn: number; priceOut: number };

export const costOf = (prices: Prices, tokensIn: number, tokensOut: number): number =>
  (tokensIn * prices.priceIn + tokensOut * prices.priceOut) / 1_000_000;

/** More than any provider counts for one picture of the size the app sends. */
export const pictureTokens = 2000;

/** Errs high: three characters to a token, and the longest reply allowed. */
export const estimate = (prices: Prices, messages: Message[], replyTokens = maxReplyTokens): number => {
  const pictures = messages.flatMap((m) => typeof m.content === "string" ? [] : m.content).filter((p) => p.type === "image_url").length;
  const characters = messages.reduce((sum, m) => sum + textOf(m).length, 0);
  return costOf(prices, Math.ceil(characters / 3) + pictures * pictureTokens, replyTokens);
};

/** An answer to a person may use the part of the day kept for people. */
export async function reserve(db: Admin, agent: string, cost: number, model: string, toPerson: boolean): Promise<number | null> {
  return check(await db.rpc("reserve_spend", { p_agent: agent, p_cost: cost, p_reply: toPerson, p_model: model })) as number | null;
}

/** A null cost keeps the estimate, for a call whose real cost is not known. */
export async function settle(db: Admin, usage: number, tokensIn: number, tokensOut: number, cost: number | null) {
  check(await db.rpc("settle_spend", { p_usage: usage, p_in: tokensIn, p_out: tokensOut, p_cost: cost }));
}

export async function release(db: Admin, usage: number) {
  check(await db.rpc("release_spend", { p_usage: usage }));
}
