// The ten Theme Factory themes as the skill's themes/*.md define them (palette hex codes and
// font pairs, unchanged), plus "Summit Asphalt", the custom theme made for this deck
// (themes/summit-asphalt.md). Each palette is mapped to roles for the deck:
//   ground   slide background          head  headings and big numbers
//   text     body text                 muted secondary text, axis labels, hairlines
//   lo/mid/hi  gradient bands on the climb chart (under 7 %, 7-9 %, over 9 %)
//   area     the profile's fill
// The draft is the deck as it was before any theme: Office-like defaults.
window.THEMES = {
  draft: {
    name: 'Draft', ground: '#ffffff', head: '#1f1f1f', text: '#333333', muted: '#7a7a7a',
    lo: '#a5a5a5', mid: '#4472c4', hi: '#ed7d31', area: '#4472c4',
    hfont: '"DejaVu Sans"', hweight: 700, bfont: '"DejaVu Sans"', hstyle: 'normal', hcase: 'none',
  },
  'ocean-depths': {
    name: 'Ocean Depths', ground: '#1a2332', head: '#f1faee', text: '#f1faee', muted: '#a8dadc',
    lo: '#a8dadc', mid: '#2d8b8b', hi: '#f1faee', area: '#2d8b8b',
    hfont: '"DejaVu Sans"', hweight: 700, bfont: '"DejaVu Sans"',
    swatches: ['#1a2332', '#2d8b8b', '#a8dadc', '#f1faee'],
  },
  'sunset-boulevard': {
    name: 'Sunset Boulevard', ground: '#264653', head: '#e76f51', text: '#e9c46a', muted: '#f4a261',
    lo: '#e9c46a', mid: '#f4a261', hi: '#e76f51', area: '#f4a261',
    hfont: '"DejaVu Serif"', hweight: 700, bfont: '"DejaVu Sans"',
    swatches: ['#e76f51', '#f4a261', '#e9c46a', '#264653'],
  },
  'forest-canopy': {
    name: 'Forest Canopy', ground: '#2d4a2b', head: '#faf9f6', text: '#faf9f6', muted: '#a4ac86',
    lo: '#7d8471', mid: '#a4ac86', hi: '#faf9f6', area: '#7d8471',
    hfont: '"FreeSerif"', hweight: 700, bfont: '"FreeSans"',
    swatches: ['#2d4a2b', '#7d8471', '#a4ac86', '#faf9f6'],
  },
  'modern-minimalist': {
    name: 'Modern Minimalist', ground: '#36454f', head: '#ffffff', text: '#ffffff', muted: '#d3d3d3',
    lo: '#708090', mid: '#d3d3d3', hi: '#ffffff', area: '#708090',
    hfont: '"DejaVu Sans"', hweight: 700, bfont: '"DejaVu Sans"',
    swatches: ['#36454f', '#708090', '#d3d3d3', '#ffffff'],
  },
  'golden-hour': {
    name: 'Golden Hour', ground: '#4a403a', head: '#f4a900', text: '#d4b896', muted: '#d4b896',
    lo: '#d4b896', mid: '#c1666b', hi: '#f4a900', area: '#c1666b',
    hfont: '"FreeSans"', hweight: 700, bfont: '"FreeSans"',
    swatches: ['#f4a900', '#c1666b', '#d4b896', '#4a403a'],
  },
  'arctic-frost': {
    name: 'Arctic Frost', ground: '#fafafa', head: '#4a6fa5', text: '#4a6fa5', muted: '#c0c0c0',
    lo: '#c0c0c0', mid: '#d4e4f7', hi: '#4a6fa5', area: '#d4e4f7',
    hfont: '"DejaVu Sans"', hweight: 700, bfont: '"DejaVu Sans"',
    swatches: ['#d4e4f7', '#4a6fa5', '#c0c0c0', '#fafafa'],
  },
  'desert-rose': {
    name: 'Desert Rose', ground: '#e8d5c4', head: '#5d2e46', text: '#5d2e46', muted: '#5d2e46', // clay failed contrast (2.4)
    lo: '#d4a5a5', mid: '#b87d6d', hi: '#5d2e46', area: '#d4a5a5',
    hfont: '"FreeSans"', hweight: 700, bfont: '"FreeSans"',
    swatches: ['#d4a5a5', '#b87d6d', '#e8d5c4', '#5d2e46'],
  },
  'tech-innovation': {
    name: 'Tech Innovation', ground: '#1e1e1e', head: '#ffffff', text: '#ffffff', muted: '#00ffff',
    lo: '#0066ff', mid: '#00ffff', hi: '#ffffff', area: '#0066ff',
    hfont: '"DejaVu Sans"', hweight: 700, bfont: '"DejaVu Sans"',
    swatches: ['#0066ff', '#00ffff', '#1e1e1e', '#ffffff'],
  },
  'botanical-garden': {
    name: 'Botanical Garden', ground: '#f5f3ed', head: '#4a7c59', text: '#4a7c59', muted: '#b7472a',
    lo: '#f9a620', mid: '#b7472a', hi: '#4a7c59', area: '#f9a620',
    hfont: '"DejaVu Serif"', hweight: 700, bfont: '"DejaVu Sans"',
    swatches: ['#4a7c59', '#f9a620', '#b7472a', '#f5f3ed'],
  },
  'midnight-galaxy': {
    name: 'Midnight Galaxy', ground: '#2b1e3e', head: '#e6e6fa', text: '#e6e6fa', muted: '#a490c2',
    lo: '#4a4e8f', mid: '#a490c2', hi: '#e6e6fa', area: '#4a4e8f',
    hfont: '"FreeSans"', hweight: 700, bfont: '"FreeSans"',
    swatches: ['#2b1e3e', '#4a4e8f', '#a490c2', '#e6e6fa'],
  },
  // custom theme, generated for this deck (see themes/summit-asphalt.md)
  'summit-asphalt': {
    name: 'Summit Asphalt', ground: '#1c1b19', head: '#efe9dc', text: '#efe9dc', muted: '#8f8a80',
    lo: '#57534c', mid: '#8f8a80', hi: '#d9452b', area: '#3a3733', accent: '#d9452b',
    hfont: '"Barlow Condensed"', hweight: 800, bfont: '"Barlow"', hstyle: 'italic', hcase: 'uppercase',
    swatches: ['#1c1b19', '#efe9dc', '#8f8a80', '#d9452b'],
  },
};
window.SHOWCASE = ['ocean-depths', 'sunset-boulevard', 'forest-canopy', 'modern-minimalist', 'golden-hour',
  'arctic-frost', 'desert-rose', 'tech-innovation', 'botanical-garden', 'midnight-galaxy'];
