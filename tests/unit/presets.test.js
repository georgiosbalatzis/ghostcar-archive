import test from "node:test";
import assert from "node:assert/strict";
import { normalizePresetText } from "../../src/services/presets.js";

test("normalizePresetText strips accents and collapses spacing", () => {
  assert.equal(normalizePresetText("  São   Paulo Grand   Prix "), "sao paulo grand prix");
});
