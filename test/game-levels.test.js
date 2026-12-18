"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const levels = require("../game-levels.js");
const core = require("../game-core.js");

const WIDTH = 960;
const HEIGHT = 600;
const PLAYER_RADIUS = 14;
const STEP = 12;

function isReachable(level, target) {
  const walls = level.walls.map(([x, y]) => ({ x: x * 48, y: y * 48, w: 48, h: 48 }));
  const queue = [level.player];
  const visited = new Set([level.player.join(",")]);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const [x, y] = queue[cursor];
    if (Math.hypot(x - target[0], y - target[1]) <= 27) return true;
    for (const [dx, dy] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
      const nextX = x + dx;
      const nextY = y + dy;
      const key = nextX + "," + nextY;
      if (nextX < PLAYER_RADIUS || nextX > WIDTH - PLAYER_RADIUS ||
          nextY < PLAYER_RADIUS || nextY > HEIGHT - PLAYER_RADIUS ||
          visited.has(key) || walls.some(wall => core.circleRect(nextX, nextY, PLAYER_RADIUS, wall))) continue;
      visited.add(key);
      queue.push([nextX, nextY]);
    }
  }
  return false;
}

test("all five level layouts keep their entities in bounds and goals reachable", () => {
  assert.equal(levels.length, 5);
  for (const [index, level] of levels.entries()) {
    assert.ok(level.name, "level " + (index + 1) + " has a name");
    assert.ok(level.subtitle, level.name + " has a stage hint");
    assert.ok(level.glyphs.length > 0, level.name + " has glyphs");
    assert.ok(isReachable(level, level.exit), level.name + " exit is reachable with gates open");
    for (const glyph of level.glyphs) {
      assert.ok(isReachable(level, glyph), level.name + " glyph at " + glyph + " is reachable");
    }
    for (const [column, row] of level.walls) {
      assert.ok(column >= 0 && column * 48 + 48 <= WIDTH);
      assert.ok(row >= 0 && row * 48 + 48 <= HEIGHT);
    }
    for (const wind of level.winds) {
      assert.ok(wind.x >= 0 && wind.y >= 0);
      assert.ok(wind.x + wind.w <= WIDTH && wind.y + wind.h <= HEIGHT);
    }
  }
});
