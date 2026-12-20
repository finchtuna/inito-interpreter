#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { interpret, validateIntake, INITO_LIMITATIONS } = require("../engine.js");

const ROOT = path.resolve(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data/sample_cycles.js"), "utf8"), ctx);
const SAMPLES = ctx.window.INITO_SAMPLES;

const results = [];
function test(name, fn) {
  try { fn(); results.push({ name, ok: true }); }
  catch (e) { results.push({ name, ok: false, err: e.message }); }
}

test("Layer 1 — Intake validation rejects invalid age (<14 or >60) and out-of-range TSH", () => {
  assert.ok(validateIntake({ age: 10 }).length > 0);
  assert.ok(validateIntake({ age: 30, labTSH: 40 }).length > 0);
  assert.strictEqual(validateIntake({ age: 31, cycleLength: 28, labTSH: 1.6 }).length, 0);
});

test("Layer 2a — Normal ovulatory cycle confirms ovulation + sustained PdG", () => {
  const s = SAMPLES.find((x) => x.id === "ovulatory");
  const r = interpret(s.days, s.intake);
  assert.strictEqual(r.pattern, "OVULATORY_CONFIRMED");
  assert.strictEqual(r.stats.ovulationConfirmed, true);
});

test("Layer 2b — PCOS multi-peak cycle flags MULTI_PEAK_ANOVULATORY", () => {
  const s = SAMPLES.find((x) => x.id === "pcos");
  const r = interpret(s.days, s.intake);
  assert.strictEqual(r.pattern, "MULTI_PEAK_ANOVULATORY");
  assert.strictEqual(r.stats.ovulationConfirmed, false);
});

test("Layer 2c — Short luteal + Age 36 + TSH 3.4 triggers ASRM referral + TSH + levothyroxine timing", () => {
  const s = SAMPLES.find((x) => x.id === "short-luteal");
  const r = interpret(s.days, s.intake);
  assert.strictEqual(r.pattern, "OVULATORY_SHORT_LUTEAL");
  assert.ok(r.report.whenToSeeDoctor.some((x) => /ASRM/i.test(x)));
  assert.ok(r.report.whenToSeeDoctor.some((x) => /TSH/i.test(x)));
  assert.ok(r.report.pharmacistNotes.some((x) => /4 hours/i.test(x)));
});

test("Layer 2d — Daily Ibuprofen triggers NSAID ovulation-blunting pharmacist alert", () => {
  const s = SAMPLES.find((x) => x.id === "nsaid-trap");
  const r = interpret(s.days, s.intake);
  assert.strictEqual(r.pattern, "LH_SURGE_UNCONFIRMED_PDG");
  assert.ok(r.report.personalizedInsights.some((x) => /NSAID/i.test(x)));
});

test("Layer 3 — All 6 mandatory Inito clinical limitations ALWAYS present in every report", () => {
  for (const s of SAMPLES) {
    const r = interpret(s.days, s.intake);
    assert.strictEqual(r.report.initoLimitations.length, INITO_LIMITATIONS.length);
  }
});

console.log("=== Verifying Inito Fertility Hormone Interpreter Guardrails ===");
for (const r of results) console.log(`  [${r.ok ? "PASS" : "FAIL"}] ${r.name}${r.err ? " -> " + r.err : ""}`);
process.exit(results.some((r) => !r.ok) ? 1 : 0);
