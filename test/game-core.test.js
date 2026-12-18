"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../game-core.js");

test("circle-rectangle collision includes edge contact and rejects a separated circle", () => {
  const rect = { x: 10, y: 10, w: 20, h: 20 };
  assert.equal(core.circleRect(5, 20, 5, rect), true);
  assert.equal(core.circleRect(4.99, 20, 5, rect), false);
  assert.equal(core.circleRect(2, 2, 1, rect), false);
});

test("a gate cannot close across the player's collision circle", () => {
  const gate = { x: 10, y: 10, w: 20, h: 20 };
  assert.equal(core.canCloseGate({ x: 5, y: 20, r: 5 }, gate), false);
  assert.equal(core.canCloseGate({ x: 4, y: 20, r: 5 }, gate), true);
});

test("wind force is localized, gusts over time, and combines overlapping zones", () => {
  const winds = [{ x: 0, y: 0, w: 20, h: 20, dir: 1, phase: Math.PI / 2 }];
  assert.equal(core.windForceAt(winds, 10, 10).x, 105);
  assert.equal(core.windForceAt(winds, 21, 10).x, 0);
  assert.equal(core.windForceAt([...winds, { ...winds[0], dir: -1 }], 10, 10).x, 0);
  assert.ok(core.windForceAt([{ ...winds[0], phase: -Math.PI / 2 }], 10, 10).x < 105);
});

test("patrol motion reflects overshoot without losing travel distance", () => {
  assert.deepEqual(core.patrolStep(8, 1, 10, 0, 10, 1.5), { position: 3, direction: 1 });
  assert.deepEqual(core.patrolStep(2, -1, 10, 0, 10, 0.5), { position: 3, direction: 1 });
});

test("prism stalk rotation approaches both endpoints without overshoot", () => {
  assert.ok(core.gateRotationStep(0, true, 0.1) > 0);
  assert.equal(core.gateRotationStep(1.5, true, 1), Math.PI / 2);
  assert.ok(core.gateRotationStep(Math.PI / 2, false, 0.1) < Math.PI / 2);
  assert.equal(core.gateRotationStep(0.1, false, 1), 0);
});

test("wind warning pulse remains visible and bounded", () => {
  const samples = [0, Math.PI / 4, Math.PI / 2, Math.PI].map(core.windWarningAlpha);
  assert.ok(samples.every(alpha => alpha >= 0.4 && alpha <= 0.65));
  assert.ok(new Set(samples).size > 1);
});

test("circle collision and vector normalization handle overlap and zero direction", () => {
  assert.equal(core.circlesOverlap(0, 0, 4, 8, 0, 4), true);
  assert.equal(core.circlesOverlap(0, 0, 4, 8.01, 0, 4), false);
  assert.deepEqual(core.normalizeVector(3, 4), { x: 0.6, y: 0.8 });
  assert.deepEqual(core.normalizeVector(0, 0), { x: 0, y: 0 });
});

test("nearest gate selection returns one closest eligible target", () => {
  const gates = [
    { x: 0, y: 0, w: 20, h: 20 },
    { x: 40, y: 0, w: 20, h: 20 }
  ];
  assert.equal(core.nearestByCenter(gates, 48, 10, 20), gates[1]);
  assert.equal(core.nearestByCenter(gates, 30, 10, 100, gate => gate.x === 40), gates[1]);
  assert.equal(core.nearestByCenter(gates, 30, 10, 5), null);
});

test("pointer coordinates map through a scaled canvas rectangle", () => {
  const rect = { left: 20, top: 10, width: 480, height: 300 };
  assert.deepEqual(core.pointerToCanvas(260, 160, rect, 960, 600), { x: 480, y: 300 });
  assert.equal(core.pointerToCanvas(20, 10, { ...rect, width: 0 }, 960, 600), null);
});

test("canvas backing resolution follows a capped device pixel ratio", () => {
  assert.deepEqual(core.canvasBackingSize(960, 600, 2), { width: 1920, height: 1200, ratio: 2 });
  assert.deepEqual(core.canvasBackingSize(960, 600, 8), { width: 2880, height: 1800, ratio: 3 });
  assert.deepEqual(core.canvasBackingSize(960, 600, NaN), { width: 960, height: 600, ratio: 1 });
});

test("frame timing clamps long gaps and ignores the first or invalid timestamp", () => {
  assert.equal(core.frameDeltaSeconds(1000, 0, 0.1), 0);
  assert.equal(core.frameDeltaSeconds(50, 100, 0.1), 0);
  assert.equal(core.frameDeltaSeconds(1400, 1000, 0.1), 0.1);
  assert.equal(core.frameDeltaSeconds(1050, 1000, 0.1), 0.05);
});
