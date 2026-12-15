import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./url.ts";

test("keeps paths on this site", () => {
  assert.equal(safeNext("/admin/requests?show=new"), "/admin/requests?show=new");
  assert.equal(safeNext("/reset-password"), "/reset-password");
});

test("anything that could leave the site goes to the dashboard", () => {
  for (const bad of [null, "", "parent", "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "/\n/evil.example", "/.//evil.example", "/x/..//evil.example"]) {
    assert.equal(safeNext(bad), "/dashboard", JSON.stringify(bad));
  }
});
