import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("frontend has accessibility and offline affordances", async () => {
  const html = await readFile("public/index.html", "utf8");
  const css = await readFile("public/styles.css", "utf8");
  const js = await readFile("public/app.js", "utf8");
  assert.match(html, /<main|id="main"/);
  assert.match(html, /Skip to main content/);
  assert.match(css, /:focus-visible/);
  assert.match(js, /aria-live/);
  assert.match(js, /आज आपको किस काम में मदद चाहिए/);
  assert.match(js, /Type instead|Type karke/);
  assert.match(js, /sugamOutbox/);
});
