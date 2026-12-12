const paths = {
  moon: "M20 15a9 9 0 01-11-12 9 9 0 1011 12z",
  sun:
    "M12 8a4 4 0 100 8 4 4 0 000-8z M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10l2 2M5 19l2-2M17 7l2-2",
  layers: "M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  book: "M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2v14",
  pen: "M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4",
  mic: "M9 6a3 3 0 016 0v6a3 3 0 01-6 0z M5 11a7 7 0 0014 0 M12 18v4 M8 22h8",
  settings: "M4 6h7m4 0h5 M4 12h2m4 0h10 M4 18h10m4 0h2 M11 3v6 M7 9v6 M15 15v6",
  clock: "M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v5l4 2",
  spark: "M13 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M5 15v6m-3-3h6",
  upload: "M12 16V3m-5 5l5-5 5 5 M4 15v5h16v-5",
  chart: "M4 4v16h17 M8 15v-4m5 4V8m5 7V5",
  check: "M4 12l5 5L20 6",
};

export const Icon = {
  props: ["n"],
  setup() {
    return { paths };
  },
  template: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="paths[n]"/></svg>',
};
