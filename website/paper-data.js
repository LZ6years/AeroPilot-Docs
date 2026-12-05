// Paper table values are transcribed from the paper, not recomputed scores.
const paperTables = [
  {
    title: ["UAV-Flow · Instruction execution", "UAV-Flow · 指令执行"],
    stub: "Method",
    blocks: [],
    columns:
      "Approach Retreat Pass Land Turn Move Shift Rotate Surround A/D Overall",
    dirs: "+++++++++++",
    sections: [
      [
        "Fixed instructions",
        "CMA-UAV|0 91.67 25.00 0 0 0 0 0 0 0 7.69\nTravel-UAV|35.71 100.00 25.00 53.70 20.00 13.33 85.71 46.67 58.33 84.21 52.38\nOpenVLA-UAV|45.24 100.00 37.50 46.30 73.33 66.67 77.55 20.00 100.00 89.47 59.34\nπ₀-UAV|59.52 100.00 50.00 66.67 33.33 60.00 18.37 46.67 58.33 26.32 49.45\nWorldVLN|97.62 91.67 40.00 92.59 60.00 100.00 85.71 46.67 58.33 94.74 79.12\nAeroPilot (Ours)†|88.10 75.00 97.50 90.74 100.00 100.00 97.96 100.00 75.00 84.21 92.31",
      ],
      [
        "Open instructions",
        "CMA-UAV|0 91.67 25.00 0 0 0 0 0 0 0 7.69\nTravel-UAV|42.86 100.00 32.50 40.74 6.67 6.67 75.51 40.00 100.00 78.95 50.18\nOpenVLA-UAV|47.62 100.00 55.00 40.74 73.33 60.00 85.71 6.67 100.00 84.21 61.17\nπ₀-UAV|71.43 100.00 62.50 72.22 80.00 80.00 40.82 60.00 75.00 15.79 62.64\nWorldVLN|95.24 91.67 40.00 98.15 53.33 100.00 85.71 33.33 41.67 94.74 78.02\nAeroPilot (Ours)†|80.95 100.00 97.50 85.19 100.00 86.67 97.96 100.00 58.33 89.47 90.11",
      ],
    ],
  },
  {
    title: [
      "AerialVLN-S · Route instruction following",
      "AerialVLN-S · 路线指令跟随",
    ],
    stub: "Method",
    model: true,
    blocks: [
      ["Validation Seen", 4],
      ["Validation Unseen", 4],
    ],
    columns: "SR OSR SDTW NE SR OSR SDTW NE",
    dirs: "+++-+++-",
    sections: [
      [
        "Statistical",
        "Random|–|0.0 0.0 0.0 109.6 0.0 0.0 0.0 149.7\nAction Sampling|–|0.9 5.7 0.3 213.8 0.2 1.1 0.1 237.6",
      ],
      [
        "Learning-based",
        "Seq2Seq|–|4.8 19.8 1.6 146.0 2.3 11.7 0.7 218.9\nCMA|–|3.0 23.2 0.6 121.0 3.2 16.0 1.1 172.1\nLAG|–|7.2 15.7 2.4 90.2 5.1 10.5 1.4 127.9",
      ],
      [
        "Zero-shot",
        "STMR|GPT-4o|12.6 31.6 – 96.3 10.8 23.0 – 119.5\nCityNavAgent|GPT-4V|13.9 30.2 5.1 80.8 11.7 35.2 5.0 60.2\nLookasideVLN|Qwen2.5-VL-72B|14.7 31.2 5.4 77.1 12.6 36.0 3.6 100.9\nAeroPilot (Ours)|GPT-6.1-SOL|20.42 26.43 10.56 72.61 16.01 25.61 7.33 84.52",
      ],
    ],
  },
  {
    title: [
      "TravelUAV · Goal-described navigation",
      "TravelUAV · 目标描述导航",
    ],
    stub: "Method",
    blocks: [
      ["Full", 4],
      ["Easy", 4],
      ["Hard", 4],
    ],
    columns: "NE SR OSR SPL NE SR OSR SPL NE SR OSR SPL",
    dirs: "-+++-+++-+++",
    sections: [
      [
        "Test Seen",
        "Human (reference)|14.15 94.51 94.51 77.84 11.68 95.44 95.44 76.19 17.16 93.37 93.37 79.85\nFixed Action|188.61 2.27 8.16 1.40 121.36 3.48 11.48 2.14 270.69 0.79 4.09 0.49\nRandom Action|222.20 0.14 0.21 0.07 142.07 0.26 0.39 0.13 320.12 0 0 0\nCMA|135.73 8.37 18.72 7.90 84.89 11.48 24.52 10.68 197.77 4.57 11.65 4.51\nTravelUAV-DA|98.66 17.45 48.87 15.76 66.40 20.26 51.23 18.10 138.04 14.02 45.98 12.90\nNavFoM|93.05 29.17 49.24 25.03 58.98 32.91 53.16 27.87 143.83 23.58 43.40 20.80\nLongFly|60.02 36.39 65.87 31.07 38.10 38.52 71.90 31.24 85.20 33.94 58.94 30.88\nAeroVLA|65.88 47.96 57.69 38.54 43.76 49.30 61.30 37.14 93.16 46.30 53.23 40.26\nAeroPilot (Ours)†|91.35 47.67 51.62 38.87 50.76 58.88 63.86 47.27 141.39 33.86 36.54 28.51",
      ],
    ],
  },
  {
    title: ["Component ablations", "组件消融"],
    stub: "Setting",
    blocks: [
      ["AerialVLN-S", 2],
      ["TravelUAV", 2],
    ],
    columns: "SR nDTW SR NE",
    dirs: "+++-",
    sections: [
      [
        "",
        "Module-stacked Context|13 17.22 36 109.44\nw/o Knowledge|13 18.80 47 91.66\nw/o Plan Management|18 19.22 33 130.56\nw/o Map skills|14 18.78 37 114.23\nAeroPilot|18 21.43 50 90.21",
      ],
    ],
  },
  {
    title: ["Visual budget and efficiency", "视觉预算与效率"],
    stub: "B",
    blocks: [
      ["AerialVLN-S", 2],
      ["TravelUAV", 2],
      ["Per-task overhead", 3],
    ],
    columns: "SR nDTW SR NE Input(K) Output(K) Calls",
    dirs: "+++----",
    sections: [
      [
        "",
        "10|12.00 16.74 37.00 121.71 1624.95 6.86 54.17\n20|15.00 19.09 38.00 94.34 1856.38 7.28 57.97\n30|13.00 20.21 43.00 93.95 1794.14 7.53 58.39",
      ],
    ],
  },
];
