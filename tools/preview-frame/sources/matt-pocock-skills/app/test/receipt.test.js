import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { subtotal, service, total, euro } from "../src/receipt.js";

const dinner = JSON.parse(readFileSync(new URL("../data/dinner.json", import.meta.url)));

test("the receipt adds up as printed", () => {
  assert.equal(subtotal(dinner), 15800);
  assert.equal(service(dinner), 1896);
  assert.equal(total(dinner), 17696);
});

test("money prints in euros", () => {
  assert.equal(euro(17696), "€176.96");
});
