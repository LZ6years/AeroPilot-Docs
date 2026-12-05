const terms = {
  Method: "方法",
  Setting: "设置",
  "Fixed instructions": "固定指令",
  "Open instructions": "开放指令",
  "Learning-based methods": "学习型方法",
  "Zero-shot methods": "零样本方法",
  "Validation Seen": "已见环境验证集",
  "Validation Unseen": "未见环境验证集",
  Full: "全部",
  Easy: "简单",
  Hard: "困难",
  "Test Seen": "已见环境测试集",
  "Per-task overhead": "每任务开销",
  Approach: "接近",
  Retreat: "后退",
  Pass: "通过",
  Land: "降落",
  Turn: "转向",
  Move: "移动",
  Shift: "平移",
  Rotate: "旋转",
  Surround: "环绕",
  "A/D": "升降",
  Overall: "总体",
};
function term(x) {
  return say(x, terms[x] || x);
}
function rows(block, model) {
  return block.split("\n").map((line) => {
    const p = line.split("|");
    return {
      name: p[0],
      model: model ? p[1] : null,
      values: p.at(-1).split(" "),
    };
  });
}
function makeTable(i) {
  const spec = paperTables[i],
    columns = spec.columns.split(" "),
    groups = spec.sections.map(([label, text]) => ({
      label,
      data: rows(text, spec.model),
    }));
  const t = document.createElement("table");
  const rank = (pool, index) =>
    [
      ...new Set(
        pool
          .filter((row) => !row.name.startsWith("Human"))
          .map((row) => Number(row.values[index]))
          .filter(Number.isFinite),
      ),
    ].sort((a, b) => (spec.dirs[index] === "-" ? a - b : b - a));
  const stub =
    '<th scope="col" rowspan="' +
    (spec.blocks.length ? 2 : 1) +
    '">' +
    term(spec.stub) +
    "</th>" +
    (spec.model ? '<th rowspan="2" scope="col">MLLM</th>' : "");
  const fields = columns
    .map(
      (x, j) =>
        '<th scope="col">' +
        term(x) +
        (i ? " " + (spec.dirs[j] === "-" ? "↓" : "↑") : "") +
        "</th>",
    )
    .join("");
  t.innerHTML =
    "<thead><tr>" +
    stub +
    (spec.blocks.length
      ? spec.blocks
          .map(
            ([name, w]) =>
              '<th scope="colgroup" colspan="' +
              w +
              '">' +
              term(name) +
              "</th>",
          )
          .join("") + "</tr><tr>"
      : "") +
    fields +
    "</tr></thead>";
  for (const group of groups) {
    const body = t.createTBody();
    if (group.label) {
      const th = document.createElement("th");
      th.colSpan = columns.length + (spec.model ? 2 : 1) + 1;
      th.scope = "rowgroup";
      th.textContent = term(group.label);
      const row = body.insertRow();
      row.className = "divider";
      row.append(th);
    }
    const pool = i === 0 ? group.data : groups.flatMap((g) => g.data);
    for (const row of group.data) {
      const tr = body.insertRow();
      if (row.name.startsWith("AeroPilot")) tr.className = "ours";
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = row.name;
      tr.append(th);
      if (spec.model) tr.insertCell().textContent = row.model;
      row.values.forEach((str, j) => {
        const cell = tr.insertCell();
        cell.textContent = str;
        if (row.name.startsWith("Human") || (i === 4 && j >= 4)) return;
        const best = rank(pool, j);
        if (Number(str) === best[0]) cell.className = "best";
        else if (i < 3 && Number(str) === best[1]) cell.className = "second";
      });
    }
  }
  return t;
}
function card(i, expanded = false) {
  const spec = paperTables[i],
    shell = document.createElement("section");
  shell.className = "table-card";
  const head = document.createElement("div");
  head.className = "barhead";
  head.innerHTML =
    "<div><small>TABLE " +
    (i + 1) +
    "</small><h3>" +
    say(...spec.title) +
    "</h3></div>";
  if (!expanded)
    button(head, say("Expand table ↗", "放大表格 ↗"), () => openTable(i));
  shell.append(head);
  const scroll = document.createElement("div");
  scroll.className = "table-scroll";
  scroll.tabIndex = 0;
  scroll.setAttribute("aria-label", say(...spec.title));
  scroll.append(makeTable(i));
  shell.append(scroll);
  const p = document.createElement("p");
  p.className = "tablenote";
  p.textContent =
    say(...spec.note) +
    (i < 3
      ? say(
          " Bold: best. Underline: second best, including ties.",
          " 加粗为最佳，下划线为次佳，包括并列。",
        )
      : "");
  shell.append(p);
  return shell;
}
function openTable(i) {
  const d = q("#table-modal");
  d.dataset.number = i;
  q("#modal-table").replaceChildren(card(i, true));
  if (!d.open) d.showModal();
}
function drawResults() {
  const out = q("#tables");
  out.replaceChildren();
  const summary = document.createElement("section");
  summary.className = "table-card";
  summary.innerHTML =
    '<div class="barhead"><div><small>' +
    say("SUMMARY", "总览") +
    "</small><h3>" +
    say("Overall success rate", "总成功率（SR）") +
    "</h3></div></div>";
  const settings = [
    "Fixed instructions",
    "Open instructions",
    "Validation Seen",
    "Validation Unseen",
    "Full",
    "Easy",
    "Hard",
  ];
  const sr = paperTables.slice(0, 3).flatMap((s, i) => {
    const a = s.sections.map((g) => rows(g[1], s.model).at(-1).values);
    return i === 0
      ? a.map((row) => row.at(-1))
      : i === 1
        ? [a.at(-1)[0], a.at(-1)[4]]
        : [a[0][1], a[0][5], a[0][9]];
  });
  const sum = document.createElement("table");
  sum.innerHTML =
    "<thead><tr><th>" +
    say("Benchmark", "数据集") +
    "</th><th>" +
    say("Setting", "设置") +
    "</th><th>SR ↑</th></tr></thead><tbody>" +
    sr
      .map(
        (s, i) =>
          '<tr><th scope="row">' +
          (i < 2 ? "UAV-Flow" : i < 4 ? "AerialVLN-S" : "TravelUAV") +
          "</th><td>" +
          term(settings[i]) +
          "</td><td>" +
          (Number.isFinite(Number(s)) ? s + "%" : say("Pending verification", "待复核")) +
          "</td></tr>",
      )
      .join("") +
    "</tbody>";
  summary.append(sum);
  out.append(summary);
  paperTables.forEach((s, i) => {
    if (i === 3) {
      const h = document.createElement("h3");
      h.textContent = say("Ablations and visual budget", "消融与视觉预算");
      h.className = "subresults";
      out.append(h);
    }
    out.append(card(i));
  });
}
route();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const orbit = q("#flight-path"),
    dot = q("#flight-dot");
  let frame = 0;
  const tick = (t) => {
    const p = orbit.getPointAtLength(
      ((t % 8500) / 8500) * orbit.getTotalLength(),
    );
    dot.setAttribute("cx", p.x);
    dot.setAttribute("cy", p.y);
    frame = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    if (e.isIntersecting) frame = requestAnimationFrame(tick);
  }).observe(orbit.closest("figure"));
}
