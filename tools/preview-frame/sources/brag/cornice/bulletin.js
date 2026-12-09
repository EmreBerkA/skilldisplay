// Today's bulletin. Everything here is invented sample data for development.
export const bulletin = {
  range: "Skarda Range",
  zone: "North Skarda",
  date: "Tue 8 Dec 2026",
  issued: "07:30",
  validTo: "17:00",
  cover: "img/ridge.jpg", // the zone's cover image (sample)
  bands: [
    { id: "high", label: "Above 2200 m", from: 2200, to: 9000 },
    { id: "mid", label: "1800 – 2200 m", from: 1800, to: 2200 },
    { id: "low", label: "Below 1800 m", from: 0, to: 1800 },
  ],
  // danger level per aspect (N, NE, E, SE, S, SW, W, NW), per band
  rose: {
    high: [3, 3, 3, 2, 2, 2, 2, 3],
    mid: [3, 3, 2, 2, 2, 2, 2, 2],
    low: [2, 2, 1, 1, 1, 1, 1, 1],
  },
  headline: "Fresh drifts on shady slopes after Sunday's gale.",
  problems: [
    {
      id: "wind-slab",
      name: "Wind slab",
      aspects: [7, 0, 1, 2],
      above: 2000,
      likelihood: "Likely",
      size: "Size 2",
      note: "Drifts behind ridges and in gullies, easy to trigger.",
      photo: "img/cornice.jpg",
    },
    {
      id: "persistent",
      name: "Persistent weak layer",
      aspects: [0, 1],
      above: 2200,
      likelihood: "Possible",
      size: "Size 2–3",
      note: "Buried facets under the November crust.",
      photo: "img/north.jpg",
    },
  ],
};

// the slope check's sample: a photo of the line you plan to ski
export const sampleSlope = { photo: "img/slope.jpg", line: "M 0.52 0.50 C 0.55 0.60 0.575 0.70 0.565 0.80 S 0.525 0.93 0.505 0.995" };

export const LEVELS = ["", "Low", "Moderate", "Considerable", "High", "Very high"];
export const ASPECTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
