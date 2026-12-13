# /ponytail-review of branch `overbuilt` (main..overbuilt, +503 −2, 14 files)

Done by following `skills/ponytail-review/SKILL.md` at ebd8654 in this run. Load assumed: one archer, one
session of 72 arrows in a browser; nothing shared between users.

What this change does: It marks the centre of each end's group on the target and prints how far off centre it is.
On top of that it adds three ways to compute the centre, a spread circle, an offset line, inch units and advice on
how many clicks to move the sight, with settings for each.

**Must fix**

1. **Sight advice can be off by half or more** (`src/analysis/SightAdvisor.js:L13-L30`, `src/config/groupConfig.js:L24-L29`)
   - **What this is:** The panel turns the group offset into sight clicks.
   - **Problem:** It guesses the click value (0.5 mm) and the sight radius (850 mm). On a sight with 0.25 mm clicks,
     end 7 needs "3 down, 4 left"; the panel says "2 down, 2 left".
   - **Fix:** Delete the sight advice. Nobody asked for it, and doing it right needs each archer's own sight values.
   - **If we skip it:** Archers move their sight by the wrong amount and blame their form.

2. **The spread circle shrinks when units are inches** (`src/analysis/GroupAnalyzer.js:L63`, `src/ui/GroupOverlay.js:L23`)
   - **What this is:** The spread circle is drawn around the group on the target.
   - **Problem:** The radius is converted to inches, but the target is drawn in cm. With "in", end 7's circle is
     7.5 cm wide instead of 18.9 cm.
   - **Fix:** Delete units and spread (not asked); otherwise draw with the cm value.
   - **If we skip it:** The circle no longer holds the arrows it describes.

**Should fix**

3. **Second clock helper** (`src/utils/vector.js:L49-L53`)
   - **What this is:** `toClockPosition` turns an angle into a clock hour.
   - **Problem:** `clockLabel` in `src/geometry.js` already does this for the "Last arrow" line, so two rules must
     now change together.
   - **Fix:** Use `clockLabel` and `polar` from `src/geometry.js`; delete `vector.js`.
   - **If we skip it:** The two lines in the panel can disagree after the next change to one of them.

4. **Three centre strategies, a base class and a factory for one used value** (`src/analysis/centreStrategies.js`)
   - **What this is:** Mean, median and trimmed mean behind a factory.
   - **Problem:** The request asks for the centre; `mean` already exists in `src/geometry.js`.
   - **Fix:** `mean(xs)`, `mean(ys)`. Delete the file and the "Centre" setting.
   - **If we skip it:** 60 lines and 2 test files to keep up for a choice nobody makes.

5. **Config, events and a feature flag nobody uses** (`src/config/groupConfig.js`, `GroupAnalyzer.js:L36-L43`, `src/app.js:L20`)
   - **What this is:** Defaults for 9 options, a subscribe/emit pair, `features.groupAnalysis`.
   - **Problem:** No caller sets them; only a test subscribes.
   - **Fix:** Delete them.
   - **If we skip it:** Every reader has to work out which settings are real.

Verdict: fix 1 and 2 first.
Lean: -490 lines possible.
Not checked: how it looks on a phone.
