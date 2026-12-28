# Live Panel preview: Troy, Night Watch

Source of the Live Panel preview (`public/previews/live-panel.webm`, `live-panel-explainer.webm`, `live-panel.jpg`). No renders
or files of the skill are kept here.

- **Signature feature:** a description of how something works becomes one fixed control screen that keeps running: lights, a log,
  counters, packets on the lines.
- **Brief given to the skill:** "The last night of Troy, as the control room would have seen it. Every light is green."
- **Idea:** day 3,652 of the siege. The Greek ships are gone, one wooden horse is left behind, the gate opens for it, the guards
  have a party. All clear. Then there is knocking from inside, and the panel shows what is in the horse: 30 men and a ladder.
  The gate opens, the ships come back, and the status changes to "Offline". The walls are still holding.
- After Virgil, *Aeneid*, Book II (public domain). The numbers are illustrative, and the picture says so, as the skill asks.

## Build (skill at commit d5aa86d8a5729cea2c78f083df672977f168a147, in a scratch folder)

```sh
python troy.py config.json                       # writes the whole panel as one config: state machines, boxes, wires, log
python3 scripts/check_frames.py --config config.json --out-dir frames     # "checked 122 time points, 0 distinct problems"
python3 scripts/render.py --config config.json --out troy.mp4 --width 1920 --height 1080 --duration 12.4 --crf 6 --audio none --keep-frames fr
```

The horse, the men and the ladder are drawn with the skill's own `path` elements. The page, the machines and the renderer are the
skill's. `scripts/fetch_fonts.sh` was not run. Font: JetBrains Mono (OFL), already on the machine. No outside pictures, no sound.
