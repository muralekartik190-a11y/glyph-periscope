"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const core = require("../game-core.js");
const levels = require("../game-levels.js");

function makeContext() {
  const methods = new Proxy({}, {
    get(target, property) {
      if (property === "createLinearGradient") {
        return () => ({ addColorStop() {} });
      }
      if (!(property in target)) target[property] = () => {};
      return target[property];
    }
  });
  return methods;
}

function bootGame(devicePixelRatio = 1, gameLevels = levels) {
  const elements = new Map();
  const frames = [];
  const windowListeners = {};
  const documentListeners = {};
  let offscreenCanvas;
  class Element {
    constructor(id) {
      this.id = id;
      this.textContent = "";
      this.listeners = {};
      this.classes = new Set();
      this.classList = {
        add: name => this.classes.add(name),
        remove: name => this.classes.delete(name),
        contains: name => this.classes.has(name)
      };
    }
    addEventListener(name, callback) {
      (this.listeners[name] ||= []).push(callback);
    }
    click() {
      for (const callback of this.listeners.click || []) callback({});
      if (this.onclick) this.onclick();
    }
    focus() {
      this.focused = true;
    }
    setAttribute(name, value) {
      this[name] = value;
    }
    getContext() {
      return makeContext();
    }
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 960, height: 600 };
    }
  }
  const document = {
    hidden: false,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element(id));
      return elements.get(id);
    },
    createElement() {
      offscreenCanvas = new Element("offscreen");
      return offscreenCanvas;
    },
    addEventListener(name, callback) {
      (documentListeners[name] ||= []).push(callback);
    }
  };
  const window = {
    devicePixelRatio,
    addEventListener(name, callback) {
      (windowListeners[name] ||= []).push(callback);
    }
  };
  const sandbox = {
    document,
    window,
    Math,
    requestAnimationFrame: callback => frames.push(callback)
  };
  window.GlyphPeriscopeCore = core;
  window.GlyphPeriscopeLevels = gameLevels;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8"), sandbox);
  return { document, elements, frames, windowListeners, documentListeners, offscreenCanvas };
}

test("game boots, starts, pauses, resumes, and renders without browser APIs", () => {
  const game = bootGame();
  const get = id => game.elements.get(id);
  assert.equal(get("overlayTitle").textContent, "Enter the Monolith");
  assert.equal(get("overlayBtn").textContent, "Start Game");

  get("overlayBtn").click();
  assert.equal(get("levelLabel").textContent, "01 / 05");
  assert.equal(get("glyphProgress").max, 3);
  assert.equal(get("glyphProgress").value, 0);
  assert.match(get("objectiveText").textContent, /^Tutorial:/);
  assert.equal(get("livesLabel")["aria-label"], "3 lives remaining");
  assert.equal(get("gameCanvas").focused, true);
  assert.equal(get("overlay").classList.contains("hidden"), true);

  game.frames.shift()(16);
  const keydown = game.windowListeners.keydown[0];
  keydown({ key: "r", repeat: false, target: null, preventDefault() {} });
  assert.equal(get("overlayTitle").textContent, "Restart the expedition?");
  assert.equal(get("overlayBtn").textContent, "Restart Run");
  keydown({ key: "Escape", repeat: false, target: null, preventDefault() {} });
  assert.equal(get("overlay").classList.contains("hidden"), true);

  keydown({ key: "Escape", repeat: false, target: null, preventDefault() {} });
  assert.equal(get("overlayTitle").textContent, "Take a breath");
  get("overlayBtn").click();
  assert.equal(get("overlay").classList.contains("hidden"), true);
  assert.equal(get("pauseBtn").textContent, "Pause");

  game.frames.shift()(32);
  assert.equal(game.frames.length, 1);
});

test("high-DPI sizing keeps both visible and cached layers sharp", () => {
  const game = bootGame(2);
  assert.equal(game.elements.get("gameCanvas").width, 1920);
  assert.equal(game.elements.get("gameCanvas").height, 1200);
  assert.equal(game.offscreenCanvas.width, 1920);
  assert.equal(game.offscreenCanvas.height, 1200);
});

test("the configured final stage reaches the win screen", () => {
  const finalLevel = {
    name: "Test Court",
    subtitle: "test",
    player: [48, 48],
    exit: [48, 48],
    glyphs: [[48, 48]],
    walls: [],
    gates: [],
    sentries: [],
    winds: []
  };
  const game = bootGame(1, [finalLevel]);
  const get = id => game.elements.get(id);
  get("overlayBtn").click();
  assert.equal(get("levelLabel").textContent, "01 / 01");
  game.frames.shift()(16);
  game.frames.shift()(33);
  assert.equal(get("overlayEyebrow").textContent, "MISSION COMPLETE");
  assert.match(get("overlayText").textContent, /cleared all 1 court and/);
});
