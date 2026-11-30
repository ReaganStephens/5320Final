const ageColumn = "1. What is your age?";
const relationshipColumn = "3. Relationship Status";
const occupationColumn = "4. Occupation Status";
const depressionColumn = "18. How often do you feel depressed or down?";

const ageBins = [
  { label: "10-14", min: 10, max: 14 },
  { label: "15-19", min: 15, max: 19 },
  { label: "20-24", min: 20, max: 24 },
  { label: "25-29", min: 25, max: 29 },
  { label: "30-34", min: 30, max: 34 },
  { label: "35-39", min: 35, max: 39 },
  { label: "40-44", min: 40, max: 44 },
  { label: "45-49", min: 45, max: 49 },
  { label: "50-54", min: 50, max: 54 },
  { label: "55-59", min: 55, max: 59 },
  { label: "60+",   min: 60, max: Infinity },
];

const barColor = "#4e79a7";
const lineColor = "#e15759";
const pieColors = ["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc948"];

const width = 440;
const height = 230;
const margin = { top: 18, right: 12, bottom: 40, left: 48 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

function getAgeBinIndex(age) {
  for (let i = 0; i < ageBins.length; i++) {
    if (age >= ageBins[i].min && age < ageBins[i].max + 1) return i;
  }
  return -1;
}

function yAxisSVG(yMin, yMax, step, title) {
  let svg = "";
  for (let v = yMin; v <= yMax + 1e-9; v += step) {
    const y = margin.top + plotHeight - ((v - yMin) / (yMax - yMin)) * plotHeight;
    svg += "<line class='grid' x1='" + margin.left + "' x2='" + (width - margin.right)
         + "' y1='" + y + "' y2='" + y + "'></line>";
    svg += "<text class='tick' x='" + (margin.left - 8) + "' y='" + (y + 4) + "' text-anchor='end'>" + v + "</text>";
  }
  svg += "<text class='axis-title' transform='translate(14," + (margin.top + plotHeight / 2) + ") rotate(-90)'"
       + " text-anchor='middle'>" + title + "</text>";
  return svg;
}

function xAxisSVG(title) {
  const band = plotWidth / ageBins.length;
  let svg = "<line class='axis' x1='" + margin.left + "' x2='" + (width - margin.right)
          + "' y1='" + (margin.top + plotHeight) + "' y2='" + (margin.top + plotHeight) + "'></line>";
  for (let i = 0; i < ageBins.length; i++) {
    const x = margin.left + (i + 0.5) * band;
    svg += "<text class='tick' x='" + x + "' y='" + (margin.top + plotHeight + 16) + "' text-anchor='middle'>"
         + ageBins[i].label + "</text>";
  }
  svg += "<text class='axis-title' x='" + (margin.left + plotWidth / 2) + "' y='" + (height - 4)
       + "' text-anchor='middle'>" + title + "</text>";
  return svg;
}

function drawAgeChart(counts, total) {
  const band = plotWidth / ageBins.length;
  const maxCount = Math.max(...counts);
  const step = maxCount > 150 ? 50 : 20;
  const yMax = Math.ceil(maxCount / step) * step;
  const yFor = function (value) { return margin.top + plotHeight - (value / yMax) * plotHeight; };

  let svg = "<svg viewBox='0 0 " + width + " " + height + "' class='chart-svg'>";
  svg += yAxisSVG(0, yMax, step, "Number of People");

  for (let i = 0; i < counts.length; i++) {
    const barWidth = band * 0.72;
    const x = margin.left + i * band + (band - barWidth) / 2;
    const y = yFor(counts[i]);
    svg += "<rect class='age-bar' x='" + x + "' y='" + y + "' width='" + barWidth
         + "' height='" + (margin.top + plotHeight - y) + "' fill='" + barColor + "'"
         + " style='animation-delay:" + (i * 0.06) + "s' data-index='" + i + "'></rect>";
    svg += "<text class='bar-label' x='" + (x + barWidth / 2) + "' y='" + (y - 5)
         + "' text-anchor='middle' style='animation-delay:" + (i * 0.06 + 0.5) + "s'>" + counts[i] + "</text>";
  }

  svg += xAxisSVG("Age Group");
  svg += "</svg>";

  const div = document.getElementById("age-chart");
  div.innerHTML = svg;

  for (const bar of div.querySelectorAll(".age-bar")) {
    bar.addEventListener("mousemove", function (event) {
      const i = Number(bar.dataset.index);
      showTooltip(
        "<b>Age " + ageBins[i].label + "</b><br>"
        + "People: " + counts[i] + " (" + (counts[i] / total * 100).toFixed(1) + "%)",
        event
      );
    });
    bar.addEventListener("mouseleave", hideTooltip);
  }
}

function drawDepressionChart(scoresByBin) {
  const band = plotWidth / ageBins.length;
  const yFor = function (value) { return margin.top + plotHeight - ((value - 1) / 4) * plotHeight; };

  const points = [];
  for (let i = 0; i < ageBins.length; i++) {
    if (scoresByBin[i].length === 0) continue;
    points.push({
      index: i,
      x: margin.left + (i + 0.5) * band,
      y: yFor(average(scoresByBin[i])),
      value: average(scoresByBin[i]),
      count: scoresByBin[i].length,
    });
  }

  let svg = "<svg viewBox='0 0 " + width + " " + height + "' class='chart-svg'>";
  svg += yAxisSVG(1, 5, 1, "Avg. Depression Score (1-5)");

  let path = "";
  for (const p of points) {
    path += (path === "" ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1);
  }
  svg += "<path class='trend-line' d='" + path + "' stroke='" + lineColor + "' pathLength='1'></path>";

  for (let k = 0; k < points.length; k++) {
    const p = points[k];
    svg += "<circle class='line-point' cx='" + p.x + "' cy='" + p.y + "' r='4' fill='" + lineColor + "'"
         + " style='animation-delay:" + (0.2 + k * 0.1) + "s' data-k='" + k + "'></circle>";
    svg += "<text class='bar-label' x='" + p.x + "' y='" + (p.y - 10) + "' text-anchor='middle'"
         + " style='animation-delay:" + (0.4 + k * 0.1) + "s'>" + p.value.toFixed(2) + "</text>";
  }

  svg += xAxisSVG("Age Group");
  svg += "</svg>";

  const legend = "<p class='chart-legend note'>Question 18: \"How often do you feel depressed or down?\" "
    + "(1 = never, 5 = very often). Hover to see how many people are in each group.</p>";

  const div = document.getElementById("depression-chart");
  div.innerHTML = svg + legend;

  for (const dot of div.querySelectorAll(".line-point")) {
    dot.addEventListener("mousemove", function (event) {
      const p = points[Number(dot.dataset.k)];
      showTooltip(
        "<b>Age " + ageBins[p.index].label + "</b><br>"
        + "Avg. depression score: " + p.value.toFixed(4) + "<br>"
        + "People: " + p.count,
        event
      );
    });
    dot.addEventListener("mouseleave", hideTooltip);
  }
}

function countValues(rows, column) {
  const counts = {};
  for (const row of rows) {
    const value = (row[column] || "").trim();
    if (value === "") continue;
    counts[value] = (counts[value] || 0) + 1;
  }
  const list = [];
  for (const name in counts) list.push({ name: name, count: counts[name] });
  list.sort(function (a, b) { return b.count - a.count; });
  return list;
}

function pointAt(angle, r) {
  return [r * Math.sin(angle), -r * Math.cos(angle)];
}

function drawPie(divId, slices) {
  const size = 170;
  const r = 76;
  let total = 0;
  for (const s of slices) total += s.count;

  let svg = "<svg viewBox='" + (-size / 2) + " " + (-size / 2) + " " + size + " " + size + "' class='pie-svg'>";
  let angle = 0;
  for (let i = 0; i < slices.length; i++) {
    const s = slices[i];
    const share = s.count / total;
    const start = angle;
    const end = angle + share * 2 * Math.PI;
    const color = pieColors[i % pieColors.length];
    const mid = (start + end) / 2;
    const push = pointAt(mid, 5);

    let shape;
    if (share >= 0.9999) {
      shape = "<circle r='" + r + "'";
    } else {
      const p1 = pointAt(start, r);
      const p2 = pointAt(end, r);
      const bigArc = end - start > Math.PI ? 1 : 0;
      shape = "<path d='M0,0 L" + p1[0] + "," + p1[1] + " A" + r + "," + r + " 0 " + bigArc + " 1 "
            + p2[0] + "," + p2[1] + " Z'";
    }
    svg += shape + " class='pie-slice' fill='" + color + "' data-i='" + i + "'"
         + " style='--dx:" + push[0].toFixed(1) + "px; --dy:" + push[1].toFixed(1) + "px'></" + (share >= 0.9999 ? "circle" : "path") + ">";

    if (share >= 0.05) {
      const lp = pointAt(mid, r * 0.65);
      svg += "<text class='pie-label' x='" + lp[0] + "' y='" + (lp[1] + 4) + "' text-anchor='middle'>"
           + (share * 100).toFixed(1) + "%</text>";
    }
    angle = end;
  }
  svg += "</svg>";

  let legend = "<table class='pie-legend'>";
  for (let i = 0; i < slices.length; i++) {
    legend += "<tr><td><span class='key' style='background:" + pieColors[i % pieColors.length] + "'></span>"
            + slices[i].name + "</td><td class='num'>" + slices[i].count + "</td><td class='num'>"
            + (slices[i].count / total * 100).toFixed(1) + "%</td></tr>";
  }
  legend += "<tr class='total-row'><td>Total</td><td class='num'>" + total + "</td><td></td></tr></table>";

  const div = document.getElementById(divId);
  div.innerHTML = "<div class='pie-wrap'>" + svg + legend + "</div>";

  for (const slice of div.querySelectorAll(".pie-slice")) {
    slice.addEventListener("mousemove", function (event) {
      const s = slices[Number(slice.dataset.i)];
      showTooltip(
        "<b>" + s.name + "</b><br>"
        + "People: " + s.count + "<br>"
        + "Share: " + (s.count / total * 100).toFixed(1) + "%",
        event
      );
    });
    slice.addEventListener("mouseleave", hideTooltip);
  }
}

async function drawCharts() {
  const rows = await loadCSV("data/social_media_well_being.csv");

  const ageCounts = ageBins.map(function () { return 0; });
  const depressionScores = ageBins.map(function () { return []; });
  let total = 0;

  for (const row of rows) {
    const age = Number(row[ageColumn]);
    const bin = getAgeBinIndex(age);
    if (bin === -1 || isNaN(age)) continue;
    ageCounts[bin]++;
    total++;
    const score = Number(row[depressionColumn]);
    if (!isNaN(score) && row[depressionColumn] !== "") depressionScores[bin].push(score);
  }

  drawAgeChart(ageCounts, total);
  drawDepressionChart(depressionScores);
  drawPie("relationship-chart", countValues(rows, relationshipColumn));
  drawPie("occupation-chart", countValues(rows, occupationColumn));
}

drawCharts().catch(function () {
  document.getElementById("age-chart").innerHTML =
    "Could not load the CSV. Start the site with <code>python -m http.server</code> "
    + "and open <code>http://localhost:8000</code> (see README.md).";
});
