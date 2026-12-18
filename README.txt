# G1731: Glyph Periscope

A five-level 2D browser game made with HTML5 Canvas, CSS and JavaScript.

## Files
- `index.html` — game page and interface
- `style.css` — design and layout
- `game.js` — player movement, five levels, hazards, collisions, score and progression

## Run in Visual Studio Code
1. Extract `Glyph_Per iscope.zip` (the downloaded ZIP) to a folder.
2. Open Visual Studio Code.
3. Choose **File → Open Folder** and select the extracted `Glyph_Per iscope` folder.
4. In the Explorer panel, click `index.html`.
5. Right-click inside the editor and choose **Open with Live Server**.
   - If Live Server is not installed: open Extensions (left sidebar), search `Live Server`, install it, then repeat step 5.
6. Your browser opens the game. Click **Start Game**.

You can also double-click `index.html` to open it in a browser, but Live Server is recommended.

## Controls
- Move: `W A S D` or arrow keys
- Rotate the nearest prism gate: `E`
- Pause / resume: `P`, `Escape`, or the Pause button
- Restart the run: `R`, then confirm with the on-screen button (Escape cancels)
- Mouse: click a prism gate to toggle it

## Goal
Collect all three glowing glyphs in each court, then enter the glowing exit. Avoid red sentries and the wind zones. Clear all five levels to win.

## Customize
Open `game.js` and find `const levelData`. It contains the five level layouts:
- `player` and `exit` positions
- `glyphs` positions
- `walls` grid positions
- `gates` prism gates
- `sentries` patrol routes
- `winds` desert wind zones

The game uses a 960 × 600 canvas and 48-pixel grid tiles.
