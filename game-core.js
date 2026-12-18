(function (root, factory) {
  const core = factory();
  if (typeof module === "object" && module.exports) module.exports = core;
  if (root) root.GlyphPeriscopeCore = core;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function circleRect(cx, cy, radius, rect) {
    const nearestX = clamp(cx, rect.x, rect.x + rect.w);
    const nearestY = clamp(cy, rect.y, rect.y + rect.h);
    return (cx - nearestX) ** 2 + (cy - nearestY) ** 2 <= radius ** 2;
  }

  function canCloseGate(player, gate) {
    return !circleRect(player.x, player.y, player.r, gate);
  }

  function windForceAt(winds, x, y) {
    let forceX = 0;
    for (const wind of winds) {
      if (x <= wind.x || x >= wind.x + wind.w || y <= wind.y || y >= wind.y + wind.h) continue;
      const gust = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(wind.phase));
      forceX += wind.dir * (wind.strength || 105) * gust;
    }
    return { x: forceX, y: 0 };
  }

  function patrolStep(position, direction, speed, min, max, dt) {
    const range = max - min;
    if (range <= 0 || direction === 0 || dt <= 0) return { position, direction };
    const offset = position - min;
    let phase = direction < 0 ? 2 * range - offset : offset;
    phase = (phase + speed * dt) % (2 * range);
    if (phase <= range) return { position: min + phase, direction: 1 };
    return { position: max - (phase - range), direction: -1 };
  }

  function gateRotationStep(angle, open, dt) {
    const target = open ? Math.PI / 2 : 0;
    const difference = target - angle;
    const step = Math.min(Math.abs(difference), Math.max(0, dt) * 5);
    return angle + Math.sign(difference) * step;
  }

  function windWarningAlpha(phase) {
    return 0.4 + 0.25 * (0.5 + 0.5 * Math.sin(phase * 2));
  }

  function circlesOverlap(ax, ay, ar, bx, by, br) {
    return (ax - bx) ** 2 + (ay - by) ** 2 <= (ar + br) ** 2;
  }

  function nearestByCenter(items, x, y, maxDistance, predicate) {
    let nearest = null;
    let nearestDistance = maxDistance;
    for (const item of items) {
      if (predicate && !predicate(item)) continue;
      const distance = Math.hypot(x - (item.x + item.w / 2), y - (item.y + item.h / 2));
      if (distance < nearestDistance) {
        nearest = item;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  function normalizeVector(x, y) {
    const length = Math.hypot(x, y);
    return length === 0 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
  }

  function pointerToCanvas(clientX, clientY, rect, width, height) {
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: (clientX - rect.left) * width / rect.width,
      y: (clientY - rect.top) * height / rect.height
    };
  }

  function canvasBackingSize(width, height, devicePixelRatio) {
    const ratio = Number.isFinite(devicePixelRatio)
      ? clamp(devicePixelRatio, 1, 3)
      : 1;
    return { width: Math.round(width * ratio), height: Math.round(height * ratio), ratio };
  }

  function frameDeltaSeconds(now, previous, maximum) {
    if (!Number.isFinite(previous) || previous <= 0) return 0;
    return clamp((now - previous) / 1000, 0, maximum);
  }

  return { clamp, circleRect, canCloseGate, windForceAt, patrolStep, gateRotationStep, windWarningAlpha, circlesOverlap, nearestByCenter, normalizeVector, pointerToCanvas, canvasBackingSize, frameDeltaSeconds };
});
