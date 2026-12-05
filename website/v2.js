"use strict";
const q = (s) => document.querySelector(s),
  v = q("#video");
const staticText = new Map(
  [...document.querySelectorAll("[data-zh]")].map((e) => [e, e.textContent]),
);
const groups = {
  "AerialVLN-S": ["gate", "bridge", "red"],
  TravelUAV: ["plaza", "moto", "street"],
  "UAV-Flow": ["umbrella", "car", "sculpture"],
};
const cn = {
  gate: [
    "海鲜店蓝色大门",
    "沿建筑外墙下降，经过空调机组后，在海鲜店的蓝色大门前停下。",
    "起飞左转，沿街观察建筑外墙上的空调，转向后沿粉色墙面下降。右转，沿对面建筑上升至屋顶，看向卫星天线。靠近屋顶梯子并左转，看前方建筑。接近它们后左转，观察屋顶天线。再右转，观察墙上空调和下一栋楼的天线。飞到下一栋蓝色建筑，沿墙下降，经过空调直到地面，停在海鲜店蓝色大门前。",
  ],
  bridge: [
    "运河与第二座桥",
    "从第一座桥到对岸转弯，在第二座桥中段下降。",
    "起飞后左转 90 度，沿路直飞。在下个路口右转上桥；刚过桥就左转。到路的尽头右转，飞到下一座桥的一半处降落。",
  ],
  red: [
    "在红色建筑前停下",
    "从水道进入街道，检查对面建筑的立面。",
    "右转，沿水道飞行。经过两座桥，在第一条路左转。向路的尽头前进，在另一侧的红色建筑前停下。",
  ],
  plaza: [
    "在广场寻找行人",
    "沿店面飞向开阔路口，在带旗帜的建筑旁寻找行人。",
    "目标位于无人机左前方。以正前方为 x 轴、右方为 y 轴，目标偏航角为 316.0 度。男子站在红色地面上，旁边的多层建筑挂有旗帜，周边摆放着绿植花箱。他靠近铺有粉色地砖的人行道，邻近带交通标线的街道、路灯和树木，背景是城市建筑。请操控无人机找到目标。",
  ],
  moto: [
    "街边的蓝色摩托车",
    "观察带拱窗的建筑，靠近路边车辆以确认目标。",
    "目标在无人机后方。以正前方为 x 轴、右方为 y 轴，目标偏航角为 −170.0 度。蓝色摩托车位于深色沥青路面上，紧靠人行道；旁边的高楼有从不同角度可见的拱形窗户，周围有树木、路灯和长椅。请操控无人机找到目标。",
  ],
  street: [
    "住宅街旁的女子",
    "沿住宅区检查人行道，利用周围景物定位行人。",
    "目标在无人机右侧。以正前方为 x 轴、右方为 y 轴，目标偏航角为 77.0 度。女子沿住宅街旁的铺装小径行走，周围有住宅、草坪和树木。一侧是木屋，另一侧是带中心线的道路，与小径平行；附近还有整齐排列的植物和户外设施。请操控无人机找到目标。",
  ],
  umbrella: [
    "从遮阳伞左侧通过",
    "先向左横移，再沿街转向，从伞的一侧通过。",
    "请从遮阳伞的左侧通过。",
  ],
  car: [
    "在汽车前方降落",
    "转向确认前保险杠的位置，缓慢下降。",
    "需要朝汽车前方降落。",
  ],
  sculpture: [
    "从雕塑左侧通过",
    "调整视角确认雕塑的位置，经过之后停止飞行。",
    "请从雕塑左侧通过。",
  ],
};
const cj = {
  gate: ["寻找店面", "确认蓝色大门", "测量停止距离"],
  bridge: ["通过第一座桥", "寻找第二座桥", "下降至桥面"],
  red: ["检查河岸", "靠近红色建筑"],
  plaza: ["穿过路口", "发现行人"],
  moto: ["检查建筑立面", "靠近候选车辆"],
  street: ["检查街区", "确认行人"],
  umbrella: ["沿街转向", "通过伞篷"],
  car: ["寻找前保险杠", "开始下降"],
  sculpture: ["检查通过路线", "确认已通过"],
};
let lang = "en",
  key = null,
  filter = "All",
  view = "overview",
  timer = 0,
  startAt = null;
const say = (en, zh) => (lang === "zh" ? zh : en);
// These edited demonstrations are separate from the raw episode archive.
const demos = {
  "uav-flow": {
    dataset: "UAV-Flow", duration: "34.5",
    title: ["Clarify, then approach", "澄清目标，再接近"],
    description: ["AeroPilot asks for clarification, follows your choice, and approaches the intended umbrella.", "AeroPilot 主动澄清目标，根据用户选择接近指定遮阳伞。"],
  },
  "aerial-vln-s": {
    dataset: "AerialVLN-S", duration: "50.3",
    title: ["Follow a multi-landmark route", "沿多个地标执行路线"],
    description: ["AeroPilot follows a multi-landmark route, adjusts its viewpoint near cables, and reaches the blue gate.", "AeroPilot 按多个地标执行路线，在电缆附近调整视角，最终抵达蓝色店门。"],
  },
  traveluav: {
    dataset: "TravelUAV", duration: "112.2",
    title: ["Find the blue motorcycle", "寻找蓝色摩托车"],
    description: ["AeroPilot searches the city from a target description and confirms the blue motorcycle.", "AeroPilot 根据目标描述搜索街区，靠近并确认蓝色摩托车。"],
  },
};
function showDemo(id) {
  const selected = Object.hasOwn(demos, id) ? id : "uav-flow";
  const player = q("#demo-video"), demo = demos[selected];
  // Updating translated copy must not reload the video or lose its position.
  if (player.dataset.selectedDemo !== selected) {
    player.pause();
    player.dataset.selectedDemo = selected;
    player.src = "media/demos/" + selected + ".mp4";
    player.poster = "media/demos/" + selected + "-poster.jpg";
    player.load();
  }
  player.setAttribute("aria-label", demo.dataset + say(" demonstration", " 演示"));
  q("#demo-title").textContent = say(...demo.title);
  q("#demo-description").textContent = say(...demo.description);
  q("#demo-download").href = player.src;
  q("#demo-download").textContent = say("Download MP4", "下载 MP4") + " · " + demo.duration + " s ↓";
  document.querySelectorAll("[data-demo]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.demo === selected));
  });
}
document.querySelectorAll("[data-demo]").forEach((b) => {
  b.onclick = () => {
    history.replaceState(history.state, "", address({ demo: b.dataset.demo }, "demos"));
    showDemo(b.dataset.demo);
  };
});
const fmt = (t) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
function address(values, hash) {
  const u = new URL(location.href);
  for (const [k, val] of Object.entries(values)) {
    if (!val) u.searchParams.delete(k);
    else u.searchParams.set(k, val);
  }
  if (hash !== undefined) u.hash = hash;
  return u;
}
function button(parent, label, fn, on) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  if (on !== undefined) b.setAttribute("aria-pressed", String(on));
  parent.append(b);
  return b;
}
const views = {
  overview: ["Overview", "框架总览", "framework.png"],
  tools: ["Shared tools", "共享工具", "tools.png"],
  history: ["Interaction history", "交互历史", "history.png"],
};
function stopCycle() {
  clearInterval(timer);
  timer = 0;
  cycleLabel();
}
function cycleLabel() {
  q("#cycle").textContent = timer
    ? say("Pause cycle", "暂停轮播")
    : say("Auto cycle", "自动轮播");
  q("#cycle").setAttribute("aria-pressed", String(!!timer));
}
function showView(x, manual = false) {
  view = Object.hasOwn(views, x) ? x : "overview";
  if (manual) {
    stopCycle();
    history.replaceState(
      history.state,
      "",
      address({ view: view === "overview" ? null : view }, "method"),
    );
  }
  const nav = q("#views");
  for (const [id, labels] of Object.entries(views)) {
    let b = nav.querySelector('[data-view="' + id + '"]');
    if (!b) {
      b = button(nav, "", () => showView(id, true));
      b.dataset.view = id;
    }
    b.textContent = say(...labels);
    b.setAttribute("aria-pressed", String(id === view));
  }
  q("#fullfig").href = "media/" + views[view][2];
  const fig = (src, caption) =>
    '<figure><img src="media/' +
    src +
    '" alt="' +
    caption +
    '"><figcaption>' +
    caption +
    "</figcaption></figure>";
  const link = (time, label) =>
    '<a class="jump-episode" href="' +
    address({ case: "umbrella", t: time }, "episode").href +
    '">' +
    label +
    " →</a>";
  const copy = (title, desc) => "<h3>" + title + "</h3><p>" + desc + "</p>";
  let s = "";
  if (view === "overview")
    s =
      fig(
        "framework.png",
        say(
          "Fig. 2 · Overview of the AeroPilot framework",
          "图 2 · AeroPilot 框架总览",
        ),
      ) +
      "<p>" +
      say(
        "The model selects a skill from the current state and chronological history. The runtime validates and executes its call, then records the outcome and next observation.",
        "模型从当前状态和时序历史选择技能。运行时验证并执行调用，记录结果与新观测。",
      ) +
      "</p>";
  if (view === "tools")
    s =
      '<div class="figure-pair">' +
      fig(
        "tools.png",
        say(
          "Fig. 4 · Examples of skill inputs and outputs",
          "图 4 · 技能输入与输出示例",
        ),
      ) +
      "<article>" +
      copy(
        say("(a) Visited-place memory", "(a) 已访问地点记忆"),
        say(
          "Save landmark cues for P3, the white corner building. Inspect the saved place to retrieve its observation, pose and references.",
          "保存白色街角建筑 P3 的地标线索。检查该地点可以取回历史观测、位姿与证据引用。",
        ),
      ) +
      copy(
        say("(b) Pixel-depth query", "(b) 像素测深"),
        say(
          "In Figure 4, pixel (75, 145) returns a ray range of 26.0 m. In the umbrella episode, D02 measures pixel (41, 148) in obs_0001 and gets 6.2 m.",
          "图 4 中像素 (75, 145) 的视线距离为 26.0 m。遮阳伞回放 D02 则测量 obs_0001 中的 (41, 148)，得到 6.2 m。",
        ),
      ) +
      link(4.4, say("Watch D02 in the recorded flight", "查看 D02 真实测距")) +
      copy(
        say("(c) Task-plan updates", "(c) 任务计划更新"),
        say(
          "Revision 2 marks the climb complete and advances to the left turn; the rooftop turn remains pending.",
          "第二版计划把爬升标为完成，当前步骤推进到左转，屋顶转向仍待执行。",
        ),
      ) +
      "</article></div>";
  if (view === "history")
    s = fig(
      "history.png",
      say(
        "Fig. 3 · Interaction history and context construction",
        "图 3 · 交互历史与上下文构建",
      ),
    );
  q("#view-content").innerHTML = s;
  cycleLabel();
}
q("#cycle").onclick = () => {
  if (timer) {
    stopCycle();
    return;
  }
  timer = setInterval(() => {
    if (!document.hidden && !key) {
      const all = Object.keys(views);
      showView(all[(all.indexOf(view) + 1) % all.length]);
    }
  }, 6500);
  cycleLabel();
};
const durations = {
  red: 91.88,
  street: 265.96,
  sculpture: 81.88,
  gate: 271.72,
  bridge: 189.28,
  plaza: 624.68,
  moto: 556.16,
  umbrella: 46.52,
  car: 49.84,
};
function drawLibrary() {
  const nav = q("#filters"),
    lib = q("#library");
  nav.replaceChildren();
  lib.replaceChildren();
  for (const g of ["All", ...Object.keys(groups)]) {
    const b = button(
      nav,
      g === "All" ? say("All flights", "全部案例") : g,
      () => setFilter(g),
      filter === g,
    );
    const count = document.createElement("span");
    count.className = "filter-count";
    count.textContent = g === "All" ? "9" : "3";
    b.append(" ", count);
  }
  for (const [group, keys] of Object.entries(groups)) {
    if (filter !== "All" && filter !== group) continue;
    for (const k of keys) {
      const run = episodes.runs[k],
        a = document.createElement("a");
      a.className = "case-card";
      a.href = address({ case: k, t: null }, "episode");
      a.dataset.key = k;
      a.innerHTML =
        '<img loading="lazy" src="media/cover-' +
        k +
        '.png" alt=""><div><small>' +
        group +
        "</small><h3>" +
        say(run[1], cn[k][0]) +
        "</h3><span>" +
        say("Watch flight", "观看飞行") +
        "　" +
        fmt(durations[k]) +
        " →</span></div>";
      lib.append(a);
    }
  }
}
function setFilter(id) {
  filter = id;
  history.replaceState(
    { ...history.state, filter },
    "",
    address({ dataset: id === "All" ? null : id }),
  );
  drawLibrary();
}
function sync() {
  const t = v.currentTime || 0,
    d = v.duration || 0;
  q("#seek").max = d;
  q("#seek").value = t;
  q("#clock").textContent = fmt(t) + " / " + fmt(d);
  q("#play").textContent = v.paused
    ? say("Play", "播放")
    : say("Pause", "暂停");
  const m = episodes.motion[key]?.find(([a, b]) => a <= t && t < b);
  q("#command").textContent = m ? m[2] : "—";
}
function play() {
  v.play().catch((e) => {
    if (e.name !== "AbortError")
      q("#error").textContent = say(
        "Playback unavailable. Try the MP4 download.",
        "播放失败，可下载 MP4。",
      );
  });
}
function drawReader() {
  if (!key) return;
  const [g, title, brief, instruction, count, result] = episodes.runs[key];
  q("#dataset").textContent = g;
  q("#case-title").textContent = say(title, cn[key][0]);
  q("#case-desc").textContent = say(brief, cn[key][1]);
  q("#instruction").textContent = instruction;
  q("#translation").textContent = say("", cn[key][2]);
  q("#translation").hidden = lang !== "zh";
  q("#counts").textContent = say(
    count,
    count
      .replace("RGB observations", "张 RGB 观测")
      .replace("decisions", "次决策"),
  );
  q("#outcome").textContent = say(
    result,
    result
      .replace("Final distance to goal", "最终距目标")
      .replace("Human review · Success", "人工复核 · 成功"),
  );
  q("#download").href = "media/" + key + ".mp4";
  v.setAttribute("aria-label", say(title, cn[key][0]));
  q("#chapters").replaceChildren();
  episodes.jumps[key].forEach(
    ([label, t], i) =>
      (button(q("#chapters"), fmt(t) + "　" + say(label, cj[key][i]), () => {
        v.currentTime = t;
        play();
      }).disabled = v.readyState < 1),
  );
  sync();
}
function route() {
  const u = new URL(location.href);
  lang = u.searchParams.get("lang") === "zh" ? "zh" : "en";
  filter = Object.hasOwn(groups, u.searchParams.get("dataset"))
    ? u.searchParams.get("dataset")
    : "All";
  let next = u.searchParams.get("case");
  if (!Object.hasOwn(episodes.runs, next)) next = null;
  document.body.classList.toggle("reading", !!next);
  if (next) q("#demo-video").pause();
  q("#episode").hidden = !next;
  if (key !== next) {
    stopCycle();
    v.pause();
    key = next;
    if (key) {
      q("#play").disabled = true;
      q("#retry").hidden = true;
      q("#error").textContent = "";
      q("#task").open = true;
      startAt = Math.max(0, Number(u.searchParams.get("t")) || 0);
      v.poster = "media/cover-" + key + ".png";
      v.src = "media/" + key + ".mp4";
      v.load();
      v.playbackRate = +q("#rate").value;
    } else {
      v.removeAttribute("src");
      v.load();
    }
  }
  localize();
  showView(u.searchParams.get("view") || "overview");
  drawLibrary();
  drawReader();
  drawResults();
}
function localize() {
  document.querySelectorAll('[data-doc-path]').forEach((link) => {
    link.href = 'docs/' + lang + '/' + link.dataset.docPath;
  });
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  for (const [e, en] of staticText) e.textContent = say(en, e.dataset.zh);
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang)),
    );
  q("#seek").setAttribute("aria-label", say("Playback position", "播放位置"));
  q("#rate").setAttribute("aria-label", say("Playback speed", "播放速度"));
  showDemo(new URL(location.href).searchParams.get("demo"));
}
document.querySelectorAll("[data-lang]").forEach(
  (b) =>
    (b.onclick = () => {
      lang = b.dataset.lang;
      history.replaceState(
        history.state,
        "",
        address({ lang: lang === "zh" ? "zh" : null }),
      );
      localize();
      showView(view);
      drawLibrary();
      drawReader();
      drawResults();
      if (q("#table-modal").open) openTable(+q("#table-modal").dataset.number);
    }),
);
function openEpisode(href) {
  history.replaceState({ ...history.state, fromY: scrollY }, "");
  history.pushState({ reader: true }, "", href);
  route();
  window.scrollTo({ top: 0, behavior: "instant" });
}
function backToLibrary() {
  if (history.state?.reader) {
    history.back();
    return;
  }
  history.replaceState(null, "", address({ case: null, t: null }, "flights"));
  route();
  q("#flights").scrollIntoView();
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.matches(".case-card,.jump-episode")) {
    e.preventDefault();
    openEpisode(a.href);
  } else if (a.id === "return") {
    e.preventDefault();
    backToLibrary();
  } else if (key && a.getAttribute("href")?.startsWith("#")) {
    e.preventDefault();
    history.pushState(null, "", address({ case: null, t: null }, a.hash));
    route();
    document.querySelector(a.hash)?.scrollIntoView();
  }
});
document
  .querySelectorAll("[data-group-link]")
  .forEach(
    (b) =>
      (b.onclick = () => setFilter(Object.keys(groups)[+b.dataset.groupLink])),
  );
window.addEventListener("popstate", () => {
  route();
  if (!key && Number.isFinite(history.state?.fromY))
    requestAnimationFrame(() =>
      window.scrollTo({ top: history.state.fromY, behavior: "instant" }),
    );
});
q("#play").onclick = () => (v.paused ? play() : v.pause());
v.onclick = q("#play").onclick;
q("#seek").oninput = () => {
  if (v.readyState) v.currentTime = +q("#seek").value;
};
q("#rate").onchange = () => (v.playbackRate = +q("#rate").value);
v.onloadedmetadata = () => {
  if (!key) return;
  q("#play").disabled = false;
  if (startAt !== null) {
    v.currentTime = Math.min(startAt, v.duration || 0);
    startAt = null;
  }
  drawReader();
};
v.onerror = () => {
  if (v.error && key) {
    q("#retry").hidden = false;
    q("#error").textContent = say("Video unavailable.", "暂时无法加载视频。");
  }
};
q("#retry").onclick = () => {
  q("#retry").hidden = true;
  q("#error").textContent = "";
  v.load();
};
for (const e of ["timeupdate", "play", "pause", "seeked", "ended"])
  v.addEventListener(e, sync);
