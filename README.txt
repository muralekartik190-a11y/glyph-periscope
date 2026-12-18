# G1731: Glyph Periscope

A five-level 2D browser game made with HTML5 Canvas, CSS and JavaScript.

## Files
- `index.html` — game page and interface
- `style.css` — design and layout
- `game.js` — rendering, controls, gameplay, scoring and progression
- `game-core.js` — reusable collision, timing and canvas helpers
- `game-levels.js` — five stage layouts and hazard data
- `test/` — Node tests for game rules, runtime startup and stage reachability

## Run in Visual Studio Code
1. Open this project folder in Visual Studio Code.
2. In the Explorer panel, click `index.html`.
3. Right-click inside the editor and choose **Open with Live Server**.
   - If Live Server is not installed: open Extensions (left sidebar), search `Live Server`, install it, then repeat step 3.
4. Your browser opens the game. Click **Start Game**.

You can also double-click `index.html` to open it in a browser, but Live Server is recommended.

## Run tests
With Node.js 18 or newer installed, run `node --test` from the project folder. The suite checks game rules, the browser-free startup/pause/restart flow, and reachability of each glyph and exit in all five stages.

## Controls
- Move: `W A S D` or arrow keys
- Rotate the nearest prism gate: `E`
- Pause / resume: `P`, `Escape`, or the Pause button
- Restart the run: `R`, then confirm with the on-screen button (Escape cancels)
- Mouse: click a prism gate to toggle it

## Goal
Collect all three glowing glyphs in each court, then enter the glowing exit. Avoid red sentries and the wind zones. Clear all five levels to win.

## Customize
Open `game-levels.js` to edit the five level layouts:
- `player` and `exit` positions
- `glyphs` positions
- `walls` grid positions
- `gates` prism gates
- `sentries` patrol routes
- `winds` desert wind zones

The game uses a 960 × 600 logical canvas and 48-pixel grid tiles. Its backing resolution scales with the display's pixel density.
