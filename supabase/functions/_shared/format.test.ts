import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { sanitise } from "./format.ts";

Deno.test("sanitise strips nested and partial markup without leaving angle brackets", () => {
  assertEquals(sanitise(" <b>Sam</b>\n<scr<i>ipt> <open "), "Sam script open");
  assertEquals(sanitise("O'Neil & Co.\x00"), "O'Neil & Co.");
});
