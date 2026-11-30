const maxValue = 6;
const chartHeight = 380;

const bars = [
  { column: "actual_productivity_score", label: "Avg. Actual Productivity", color: "#f28e2b" },
  { column: "stress_level", label: "Avg. Stress Level", color: "#4e79a7" },
];

async function drawChart() {
  const rows = await loadCSV("data/social_media_vs_productivity_cleaned.csv");

  const groups = {};
  for (const row of rows) {
    const job = row.job_type;
    if (!groups[job]) {
      groups[job] = {};
      for (const bar of bars) groups[job][bar.column] = [];
    }
    for (const bar of bars) {
      groups[job][bar.column].push(Number(row[bar.column]));
    }
  }
  const jobTypes = Object.keys(groups).sort();

  let html = "<div class='bar-chart'>";
  html += "<div class='y-title'>Value</div>";
  html += "<div class='y-axis' style='height:" + chartHeight + "px'>";
  for (let v = maxValue; v >= 0; v--) {
    html += "<span style='bottom:" + (v / maxValue) * chartHeight + "px'>" + v + "</span>";
  }
  html += "</div>";

  html += "<div class='panels'><div class='panels-title'>Job Type</div><div class='panel-row'>";
  for (let i = 0; i < jobTypes.length; i++) {
    const job = jobTypes[i];
    html += "<div class='panel'>";
    html += "<div class='panel-title'>" + job + "</div>";
    html += "<div class='plot' style='height:" + chartHeight + "px'>";

    for (let v = 1; v <= maxValue; v++) {
      html += "<div class='grid-line' style='bottom:" + (v / maxValue) * chartHeight + "px'></div>";
    }

    for (let j = 0; j < bars.length; j++) {
      const bar = bars[j];
      const value = average(groups[job][bar.column]);
      const height = (value / maxValue) * chartHeight;
      const delay = (i * bars.length + j) * 0.08;
      html += "<div class='bar' style='height:" + height + "px; background:" + bar.color
            + "; animation-delay:" + delay + "s'"
            + " data-job='" + job + "' data-label='" + bar.label + "' data-value='" + value + "'>"
            + "<span class='bar-value' style='animation-delay:" + (delay + 0.5) + "s'>" + value.toFixed(4) + "</span>"
            + "</div>";
    }
    html += "</div>";

    html += "<div class='bar-labels'>";
    for (const bar of bars) {
      html += "<span>" + bar.label + "</span>";
    }
    html += "</div>";
    html += "</div>";
  }
  html += "</div></div></div>";

  document.getElementById("chart").innerHTML = html;

  for (const barDiv of document.querySelectorAll(".bar")) {
    barDiv.addEventListener("mousemove", function (event) {
      showTooltip(
        "<b>" + barDiv.dataset.job + "</b><br>"
        + barDiv.dataset.label + ": " + Number(barDiv.dataset.value).toFixed(4),
        event
      );
    });
    barDiv.addEventListener("mouseleave", hideTooltip);
  }
}

drawChart().catch(function () {
  document.getElementById("chart").innerHTML =
    "Could not load the CSV. Start the site with <code>python -m http.server</code> "
    + "and open <code>http://localhost:8000</code> (see README.md).";
});
