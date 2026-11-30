const occupationColumn = "4. Occupation Status";

const measures = [
  { column: "13. On a scale of 1 to 5, how much are you bothered by worries?", label: "Worry" },
  { column: "18. How often do you feel depressed or down?", label: "Depression" },
  { column: "20. On a scale of 1 to 5, how often do you face issues regarding sleep?", label: "Sleep Problems" },
  { column: "17. How often do you look to seek validation from features of social media?", label: "Seeking Validation" },
];

const smallGroup = 20;

async function drawChart() {
  const rows = await loadCSV("data/social_media_well_being.csv");

  const groups = {};
  const counts = {};
  for (const row of rows) {
    const job = (row[occupationColumn] || "").trim();
    if (job === "") continue;
    if (!groups[job]) {
      groups[job] = {};
      counts[job] = 0;
      for (const m of measures) groups[job][m.label] = [];
    }
    counts[job]++;
    for (const m of measures) {
      const value = Number(row[m.column]);
      if (row[m.column] !== "" && !isNaN(value)) groups[job][m.label].push(value);
    }
  }

  const occupations = Object.keys(groups);
  occupations.sort(function (a, b) { return counts[b] - counts[a]; });

  const results = {};
  const allValues = [];
  for (const job of occupations) {
    results[job] = {};
    for (const m of measures) {
      results[job][m.label] = average(groups[job][m.label]);
      allValues.push(results[job][m.label]);
    }
  }
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);

  let html = "<table class='bubble-grid'>";
  html += "<tr><th></th><th colspan='" + measures.length + "'>Average Answer (1-5)</th></tr>";
  html += "<tr class='header-row'><th class='row-label'>Occupation</th>";
  for (const m of measures) {
    html += "<th>" + m.label + "</th>";
  }
  html += "</tr>";

  for (let row = 0; row < occupations.length; row++) {
    const job = occupations[row];
    html += "<tr><td class='row-label'>" + job + "<div class='row-count'>" + counts[job] + " people</div></td>";
    for (let col = 0; col < measures.length; col++) {
      const label = measures[col].label;
      const value = results[job][label];
      const delay = (row + col) * 0.08;
      const color = colorFor(value, minValue, maxValue);
      const textColor = (value - minValue) / (maxValue - minValue) > 0.6 ? "white" : "#333";
      html += "<td><div class='bubble' style='background:" + color + "; color:" + textColor + "; animation-delay:" + delay + "s'"
            + " data-job='" + job + "' data-col='" + col + "'>"
            + value.toFixed(2) + "</div></td>";
    }
    html += "</tr>";
  }
  html += "</table>";

  html += "<div class='legend'>Average answer (higher = worse)"
        + "<div class='legend-bar' style='background: linear-gradient(to right, "
        + colorFor(minValue, minValue, maxValue) + ", "
        + colorFor((minValue + maxValue) / 2, minValue, maxValue) + ", "
        + colorFor(maxValue, minValue, maxValue) + ")'></div>"
        + "<span>" + minValue.toFixed(2) + "</span><span class='right'>" + maxValue.toFixed(2) + "</span></div>";

  document.getElementById("chart").innerHTML = html;

  for (const bubble of document.querySelectorAll(".bubble")) {
    bubble.addEventListener("mousemove", function (event) {
      const job = bubble.dataset.job;
      const m = measures[Number(bubble.dataset.col)];
      let text = "<b>" + job + "</b>, " + m.label + "<br>"
        + "<i>" + m.column.replace(/^\d+\.\s*/, "") + "</i><br>"
        + "Avg. answer: " + results[job][m.label].toFixed(4) + "<br>"
        + "People: " + counts[job];
      if (counts[job] < smallGroup) {
        text += "<br><span class='warning'>Only " + counts[job] + " people, so this average is less reliable.</span>";
      }
      showTooltip(text, event);
    });
    bubble.addEventListener("mouseleave", hideTooltip);
  }
}

drawChart().catch(function () {
  document.getElementById("chart").innerHTML =
    "Could not load the CSV. Start the site with <code>python -m http.server</code> "
    + "and open <code>http://localhost:8000</code> (see README.md).";
});
