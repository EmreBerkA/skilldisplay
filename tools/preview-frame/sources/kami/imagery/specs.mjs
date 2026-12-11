// The four cloths of the invented Kelda Mill "Fell" range. Colours are fibre mixes (heathers).
export const YARNS = {
  peat:  { fibres: [["#4a3326", 0.45], ["#5e4130", 0.25], ["#2f221b", 0.18], ["#7a5a3f", 0.12]], neps: [["#c4553b", "#d9b65c", "#7f9a8a"], 0.035] },
  oat:   { fibres: [["#b9a88a", 0.45], ["#a39274", 0.25], ["#cfc0a2", 0.2], ["#8a7b62", 0.10]], neps: [["#5e4130", "#a24a35"], 0.02] },
  moss:  { fibres: [["#4f5634", 0.42], ["#636b3e", 0.25], ["#3a3f27", 0.2], ["#7d7448", 0.13]], neps: [["#c9a34e", "#b44a33", "#e2d6b8"], 0.04] },
  bark:  { fibres: [["#8a7350", 0.5], ["#6e5a3e", 0.3], ["#a08a62", 0.2]], neps: [["#a8a061"], 0.02] },
  slate: { fibres: [["#3a3d3f", 0.45], ["#2a2c2e", 0.3], ["#51524f", 0.25]], neps: [["#8b8f86"], 0.015] },
  bone:  { fibres: [["#c9bea6", 0.5], ["#b3a88f", 0.3], ["#dcd2bb", 0.2]], neps: [["#6d6458"], 0.012] },
  bracken: { fibres: [["#8a4f2c", 0.42], ["#a2633a", 0.22], ["#6b3b22", 0.22], ["#b07a46", 0.14]], neps: [["#e0c070", "#53602f"], 0.035] },
  rust:  { fibres: [["#6b3b22", 0.6], ["#4f2a19", 0.4]] },
  loch:  { fibres: [["#2f4a55", 0.55], ["#3d5d69", 0.3], ["#22363e", 0.15]] },
};

export const CLOTHS = {
  scaur: { name: "Scaur", weave: "herringbone", hb: 18, warp: [["peat", 1]], weft: [["oat", 1]], seed: 11 },
  gill:  { name: "Gill", weave: "barleycorn", warp: [["moss", 1]], weft: [["bark", 1]], seed: 23 },
  tarn:  { name: "Tarn", weave: "twill", warp: [["slate", 4], ["bone", 4]], weft: [["slate", 4], ["bone", 4]], seed: 37 },
  rigg:  { name: "Rigg", weave: "twill", warp: [["bracken", 22], ["loch", 2]], weft: [["bracken", 22], ["loch", 2]], seed: 41 },
};

export function clothSpec(id, w, h, pitch, extra = {}) {
  const c = CLOTHS[id];
  return { ...c, yarns: YARNS, w, h, pitch, ss: 2, ...extra };
}
