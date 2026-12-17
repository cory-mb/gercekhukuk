import { test } from "node:test";
import assert from "node:assert/strict";
import { botSignal, MIN_FILL_MS } from "./spam.ts";

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

test("gizli alan doluysa bot", () => {
  assert.equal(botSignal(fd({ website: "http://x", sure: "9000" })), "honeypot");
});

test("süre yoksa veya çok kısaysa bot", () => {
  assert.equal(botSignal(fd({})), "time");
  assert.equal(botSignal(fd({ sure: "abc" })), "time");
  assert.equal(botSignal(fd({ sure: String(MIN_FILL_MS - 1) })), "time");
});

test("normal kullanıcı geçer", () => {
  assert.equal(botSignal(fd({ website: "", sure: "15000" })), null);
});
