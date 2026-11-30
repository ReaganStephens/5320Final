const timeColumn = "8. What is the average time you spend on social media every day?";
const sleepColumn = "20. On a scale of 1 to 5, how often do you face issues regarding sleep?";

const timeGroups = [
  { answer: "Less than an Hour",     label: "< 1 hr" },
  { answer: "Between 1 and 2 hours", label: "1-2 hrs" },
  { answer: "Between 2 and 3 hours", label: "2-3 hrs" },
  { answer: "Between 3 and 4 hours", label: "3-4 hrs" },
  { answer: "Between 4 and 5 hours", label: "4-5 hrs" },
  { answer: "More than 5 hours",     label: "> 5 hrs" },
];

const lineColor = "#4e79a7";
const width = 620;
const height = 330;
const margin = { top: 24, right: 20, bottom: 48, left: 56 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

function yFor(value) {
  return margin.top + plotHeight - ((value - 1) / 4) * plotHeight;
}

async function drawChart() {
  const rows = await loadCSV("data/social_media_well_being.csv");

  const scores = timeGroups.map(function () { return []; });
  for (const row of rows) {
    const i = timeGroups.findIndex(function (g) { return g.answer === row[timeColumn]; });
    const score = Number(row[sleepColumn]);
    if (i === -1 || row[sleepColumn] === "" || isNaN(score)) continue;
    scores[i].push(score);
  }

  const band = plotWidth / timeGroups.length;
  const points = [];
  for (let i = 0; i < timeGroups.length; i++) {
    if (scores[i].length === 0) continue;
    const value = average(scores[i]);
    points.push({
      label: timeGroups[i].label,
      answer: timeGroups[i].answer,
      x: margin.left + (i + 0.5) * band,
      y: yFor(value),
      value: value,
      count: scores[i].length,
    });
  }

  let svg = "<svg viewBox='0 0 " + width + " " + height + "' class='chart-svg wide'>";

  for (let v = 1; v <= 5; v++) {
    const y = yFor(v);
    svg += "<line class='grid' x1='" + margin.left + "' x2='" + (width - margin.right)
         + "' y1='" + y + "' y2='" + y + "'></line>";
    svg += "<text class='tick' x='" + (margin.left - 8) + "' y='" + (y + 4) + "' text-anchor='end'>" + v + "</text>";
  }
  svg += "<text class='axis-title' transform='translate(16," + (margin.top + plotHeight / 2) + ") rotate(-90)'"
       + " text-anchor='middle'>Avg. Sleep Issues Score (1-5)</text>";

  svg += "<line class='axis' x1='" + margin.left + "' x2='" + (width - margin.right)
       + "' y1='" + (margin.top + plotHeight) + "' y2='" + (margin.top + plotHeight) + "'></line>";
  for (let i = 0; i < timeGroups.length; i++) {
    svg += "<text class='tick' x='" + (margin.left + (i + 0.5) * band) + "' y='" + (margin.top + plotHeight + 18)
         + "' text-anchor='middle'>" + timeGroups[i].label + "</text>";
  }
  svg += "<text class='axis-title' x='" + (margin.left + plotWidth / 2) + "' y='" + (height - 6)
       + "' text-anchor='middle'>Daily Social Media Time</text>";

  let path = "";
  for (const p of points) {
    path += (path === "" ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1);
  }
  svg += "<path class='trend-line' d='" + path + "' stroke='" + lineColor + "' pathLength='1'></path>";

  for (let k = 0; k < points.length; k++) {
    const p = points[k];
    svg += "<circle class='line-point' cx='" + p.x + "' cy='" + p.y + "' r='5' fill='" + lineColor + "'"
         + " style='animation-delay:" + (0.2 + k * 0.12) + "s' data-k='" + k + "'></circle>";
    svg += "<text class='bar-label' x='" + p.x + "' y='" + (p.y - 12) + "' text-anchor='middle'"
         + " style='animation-delay:" + (0.4 + k * 0.12) + "s'>" + p.value.toFixed(2) + "</text>";
  }
  svg += "</svg>";

  const div = document.getElementById("chart");
  div.innerHTML = svg;

  for (const dot of div.querySelectorAll(".line-point")) {
    dot.addEventListener("mousemove", function (event) {
      const p = points[Number(dot.dataset.k)];
      showTooltip(
        "<b>" + p.answer + "</b><br>"
        + "Avg. sleep issues score: " + p.value.toFixed(4) + "<br>"
        + "People: " + p.count,
        event
      );
    });
    dot.addEventListener("mouseleave", hideTooltip);
  }
}

drawChart().catch(function () {
  document.getElementById("chart").innerHTML =
    "Could not load the CSV. Start the site with <code>python -m http.server</code> "
    + "and open <code>http://localhost:8000</code> (see README.md).";
});
