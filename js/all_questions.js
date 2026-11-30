const timeColumn = "8. What is the average time you spend on social media every day?";

const timeGroups = [
  { answer: "Less than an Hour",     label: "< 1 hr" },
  { answer: "Between 1 and 2 hours", label: "1-2 hrs" },
  { answer: "Between 2 and 3 hours", label: "2-3 hrs" },
  { answer: "Between 3 and 4 hours", label: "3-4 hrs" },
  { answer: "Between 4 and 5 hours", label: "4-5 hrs" },
  { answer: "More than 5 hours",     label: "> 5 hrs" },
];

const questions = [
  { number: 9,  label: "Using social media without a purpose", color: "#4e79a7" },
  { number: 10, label: "Distracted by social media when busy", color: "#f28e2b" },
  { number: 11, label: "Restless without social media",        color: "#e15759" },
  { number: 12, label: "Easily distracted",                    color: "#76b7b2" },
  { number: 13, label: "Bothered by worries",                  color: "#59a14f" },
  { number: 14, label: "Difficulty concentrating",             color: "#edc948" },
  { number: 15, label: "Comparing yourself to others",         color: "#b07aa1" },
  { number: 16, label: "Feelings about those comparisons",     color: "#ff9da7" },
  { number: 17, label: "Seeking validation",                   color: "#9c755f" },
  { number: 18, label: "Feeling depressed or down",            color: "#bab0ac" },
  { number: 19, label: "Interest in daily activities changes", color: "#17becf" },
  { number: 20, label: "Sleep issues",                         color: "#3b3b98" },
];

const width = 620;
const height = 360;
const margin = { top: 20, right: 20, bottom: 48, left: 56 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;
const band = plotWidth / timeGroups.length;

let firstDraw = true;

function yFor(value) {
  return margin.top + plotHeight - ((value - 1) / 4) * plotHeight;
}

function findColumn(headers, number) {
  for (const h of headers) {
    if (h.startsWith(number + ". ")) return h;
  }
  return null;
}

function drawChart() {
  let svg = "<svg viewBox='0 0 " + width + " " + height + "' class='chart-svg wide"
          + (firstDraw ? "" : " no-anim") + "'>";

  for (let v = 1; v <= 5; v++) {
    const y = yFor(v);
    svg += "<line class='grid' x1='" + margin.left + "' x2='" + (width - margin.right)
         + "' y1='" + y + "' y2='" + y + "'></line>";
    svg += "<text class='tick' x='" + (margin.left - 8) + "' y='" + (y + 4) + "' text-anchor='end'>" + v + "</text>";
  }
  svg += "<text class='axis-title' transform='translate(16," + (margin.top + plotHeight / 2) + ") rotate(-90)'"
       + " text-anchor='middle'>Avg. Answer (1-5)</text>";

  svg += "<line class='axis' x1='" + margin.left + "' x2='" + (width - margin.right)
       + "' y1='" + (margin.top + plotHeight) + "' y2='" + (margin.top + plotHeight) + "'></line>";
  for (let i = 0; i < timeGroups.length; i++) {
    svg += "<text class='tick' x='" + (margin.left + (i + 0.5) * band) + "' y='" + (margin.top + plotHeight + 18)
         + "' text-anchor='middle'>" + timeGroups[i].label + "</text>";
  }
  svg += "<text class='axis-title' x='" + (margin.left + plotWidth / 2) + "' y='" + (height - 6)
       + "' text-anchor='middle'>Daily Social Media Time</text>";

  let shown = 0;
  for (let q = 0; q < questions.length; q++) {
    const question = questions[q];
    if (!question.visible || !question.points) continue;
    shown++;

    let path = "";
    for (const p of question.points) {
      path += (path === "" ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1);
    }
    svg += "<path class='trend-line' d='" + path + "' stroke='" + question.color + "' pathLength='1'"
         + " style='animation-delay:" + (0.3 + q * 0.06) + "s'></path>";

    for (let k = 0; k < question.points.length; k++) {
      const p = question.points[k];
      svg += "<circle class='line-point' cx='" + p.x + "' cy='" + p.y + "' r='4' fill='" + question.color + "'"
           + " style='animation-delay:" + (0.2 + q * 0.06 + k * 0.05) + "s' data-q='" + q + "' data-k='" + k + "'></circle>";
    }
  }

  if (shown === 0) {
    svg += "<text class='tick' x='" + (margin.left + plotWidth / 2) + "' y='" + (margin.top + plotHeight / 2)
         + "' text-anchor='middle'>Pick at least one question to show a line.</text>";
  }
  svg += "</svg>";

  const div = document.getElementById("chart");
  div.innerHTML = svg;
  firstDraw = false;

  for (const dot of div.querySelectorAll(".line-point")) {
    dot.addEventListener("mousemove", function (event) {
      const question = questions[Number(dot.dataset.q)];
      const p = question.points[Number(dot.dataset.k)];
      showTooltip(
        "<b>Q" + question.number + ": " + question.label + "</b><br>"
        + "<i>" + question.column.replace(/^\d+\.\s*/, "") + "</i><br>"
        + timeGroups[p.index].answer + "<br>"
        + "Avg. answer: " + p.value.toFixed(4) + "<br>"
        + "People: " + p.count,
        event
      );
    });
    dot.addEventListener("mouseleave", hideTooltip);
  }
}

function drawFilters() {
  let html = "<div class='filter-buttons'>"
           + "<button type='button' id='select-all'>Select all</button>"
           + "<button type='button' id='clear-all'>Clear all</button></div>";
  for (let q = 0; q < questions.length; q++) {
    const question = questions[q];
    html += "<label class='filter-item' title='" + question.column.replace(/'/g, "&#39;") + "'>"
          + "<input type='checkbox' data-q='" + q + "'" + (question.visible ? " checked" : "") + ">"
          + "<span class='key line-key' style='background:" + question.color + "'></span>"
          + "Q" + question.number + ". " + question.label + "</label>";
  }
  const div = document.getElementById("filters");
  div.innerHTML = html;

  for (const box of div.querySelectorAll("input[type=checkbox]")) {
    box.addEventListener("change", function () {
      questions[Number(box.dataset.q)].visible = box.checked;
      drawChart();
    });
  }
  document.getElementById("select-all").addEventListener("click", function () { setAll(true); });
  document.getElementById("clear-all").addEventListener("click", function () { setAll(false); });
}

function setAll(visible) {
  for (const question of questions) question.visible = visible;
  for (const box of document.querySelectorAll("#filters input[type=checkbox]")) box.checked = visible;
  drawChart();
}

async function setUp() {
  const rows = await loadCSV("data/social_media_well_being.csv");
  const headers = Object.keys(rows[0]);

  for (const question of questions) {
    question.column = findColumn(headers, question.number);
    question.visible = true;

    const scores = timeGroups.map(function () { return []; });
    for (const row of rows) {
      const i = timeGroups.findIndex(function (g) { return g.answer === row[timeColumn]; });
      const score = Number(row[question.column]);
      if (i === -1 || row[question.column] === "" || isNaN(score)) continue;
      scores[i].push(score);
    }

    question.points = [];
    for (let i = 0; i < timeGroups.length; i++) {
      if (scores[i].length === 0) continue;
      const value = average(scores[i]);
      question.points.push({ index: i, x: margin.left + (i + 0.5) * band, y: yFor(value),
                             value: value, count: scores[i].length });
    }
  }

  drawFilters();
  drawChart();
}

setUp().catch(function () {
  document.getElementById("chart").innerHTML =
    "Could not load the CSV. Start the site with <code>python -m http.server</code> "
    + "and open <code>http://localhost:8000</code> (see README.md).";
});
