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
        "Travel-UAV|35.71 100.00 25.00 53.70 20.00 13.33 85.71 46.67 58.33 84.21 52.38\nOpenVLA-UAV|45.24 100.00 37.50 46.30 73.33 66.67 77.55 20.00 100.00 89.47 59.34\nπ₀-UAV|59.52 100.00 50.00 66.67 33.33 60.00 18.37 46.67 58.33 26.32 49.45\nWorldVLN|97.62 91.67 40.00 92.59 60.00 100.00 85.71 46.67 58.33 94.74 79.12\nAeroPilot (Ours)†|88.10 75.00 97.50 90.74 100.00 100.00 97.96 100.00 75.00 84.21 92.31",
      ],
      [
        "Open instructions",
        "Travel-UAV|42.86 100.00 32.50 40.74 66.67 6.67 75.51 40.00 100.00 78.95 53.48\nOpenVLA-UAV|47.62 100.00 55.00 40.74 73.33 60.00 85.71 6.67 100.00 84.21 61.17\nπ₀-UAV|71.43 100.00 62.50 72.22 80.00 80.00 40.82 60.00 75.00 15.79 62.64\nWorldVLN|95.24 91.67 40.00 98.15 53.33 100.00 85.71 33.33 41.67 94.74 78.02\nAeroPilot (Ours)†|80.95 100.00 97.50 85.19 100.00 86.67 97.96 100.00 58.33 89.47 90.11",
      ],
    ],
    note: [
      "Success rates (%) for ten action categories. Each setting contains 273 cases. Overall is sample-weighted; baseline overall rates are recomputed from reported category rates. AeroPilot uses gpt-6.1-sol and human annotations. A/D = ascent/descent. † Zero-shot, without training on the target benchmark.",
      "十类动作的成功率（%）。每种设置含 273 个样本，Overall 按样本数加权，基线总体值由所报告的各类成功率重算。AeroPilot 使用 gpt-6.1-sol，依据人工标注评测。A/D 为上升或下降。† 表示未在目标基准上训练的零样本评估。",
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
        "Learning-based methods",
        "Seq2Seq|–|4.8 19.8 1.6 146.0 2.3 11.7 0.7 218.9\nCMA|–|3.0 23.2 0.6 121.0 3.2 16.0 1.1 172.1\nLAG|–|7.2 15.7 2.4 90.2 5.1 10.5 1.4 127.9",
      ],
      [
        "Zero-shot methods",
        "STMR|GPT-4o|12.6 31.6 – 96.3 10.8 23.0 – 119.5\nCityNavAgent|GPT-4V|13.9 30.2 5.1 80.8 11.7 35.2 5.0 60.2\nLookasideVLN|Qwen2.5-VL-72B|14.7 31.2 5.4 77.1 12.6 36.0 3.6 100.9\nAeroPilot (Ours)|GPT-6.1-SOL|– – – 72.61 – – – 84.52",
      ],
    ],
    note: [
      "SR, OSR and SDTW are percentages. NE is measured in meters. AeroPilot’s threshold-dependent cells are pending verification against the complete retained trajectories at 20 m.",
      "SR、OSR、SDTW 以百分数表示，NE 单位为米。AeroPilot 中依赖成功阈值的单元格，待用完整保留轨迹按 20 米复核。",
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
        "Human (reference)|14.15 94.51 94.51 77.84 11.68 95.44 95.44 76.19 17.16 93.37 93.37 79.85\nFixed Action|188.61 2.27 8.16 1.40 121.36 3.48 11.48 2.14 270.69 0.79 4.09 0.49\nCMA|135.73 8.37 18.72 7.90 84.89 11.48 24.52 10.68 197.77 4.57 11.65 4.51\nTravelUAV-DA|98.66 17.45 48.87 15.76 66.40 20.26 51.23 18.10 138.04 14.02 45.98 12.90\nNavFoM|93.05 29.17 49.24 25.03 58.98 32.91 53.16 27.87 143.83 23.58 43.40 20.80\nLongFly|60.02 36.39 65.87 31.07 38.10 38.52 71.90 31.24 85.20 33.94 58.94 30.88\nAerialVLA|65.88 47.96 57.69 38.54 43.76 49.30 61.30 37.14 93.16 46.30 53.23 40.26\nAeroPilot (Ours)†|91.35 44.92 47.74 38.87 50.76 55.94 59.90 47.27 141.39 31.34 32.76 28.51",
      ],
    ],
    note: [
      "NE is in meters; SR, OSR and SPL are percentages. Baselines follow their original protocols. AeroPilot uses front-view-only observations. Its SR and OSR use 20 m across 1,418 retained cases, including 21 collision-disabled replacements. Rankings exclude the human reference and do not imply matched protocols. † Zero-shot on the target benchmark.",
      "NE 单位为米，SR、OSR、SPL 以百分数表示。基线采用各自原始协议，AeroPilot 只使用前视观测，按 20 米口径统计 1,418 条保留案例的 SR 和 OSR，其中含 21 条关闭碰撞的替换运行。排名排除人类参考值；各方法的协议并不完全一致。† 表示目标基准上的零样本评估。",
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
        "Module-stacked Context|– 17.22 – 109.44\nw/o Knowledge|– 18.80 – 91.66\nw/o Plan Management|– 19.22 – 130.56\nw/o Map skills|– 18.78 – 114.23\nAeroPilot|– 21.43 – 90.21",
      ],
    ],
    note: [
      "Fixed subset of 100 episodes per benchmark. The SR columns are pending verification against the retained runs for every variant. nDTW is a percentage and NE is in meters.",
      "每个基准使用固定的 100 个案例。SR 待核对各消融版本的保留记录后补齐。nDTW 以百分数表示，NE 单位为米。",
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
        "10|5.00 16.74 13.00 121.71 1624.95 6.86 54.17\n20|12.00 19.09 13.00 94.34 1856.38 7.28 57.97\n30|8.00 20.21 21.00 112.94 1800.85 7.55 58.44",
      ],
    ],
    note: [
      "B is the visual budget. Each row uses the same 200 selected episodes and their retained scores at 20 m. SR and nDTW are percentages; NE is in meters. Input/output tokens (thousands) and LLM calls are averages per task. Bold indicates the best navigation values.",
      "B 为视觉预算。各行按同一组 200 个案例的保留记录统计，SR 使用 20 米口径。SR 和 nDTW 以百分数表示，NE 单位为米。输入与输出 token（千）及模型调用次数按任务平均。仅对最佳导航指标加粗。",
    ],
  },
];
