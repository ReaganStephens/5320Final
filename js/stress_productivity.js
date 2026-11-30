const ageGroups = ["18-24", "25-34", "35-44", "45-54", "55+"];

function getAgeGroup(age) {
  if (age <= 24) return "18-24";
  if (age <= 34) return "25-34";
  if (age <= 44) return "35-44";
  if (age <= 54) return "45-54";
  return "55+";
}

async function drawChart() {
  const rows = await loadCSV("data/social_media_vs_productivity_cleaned.csv");

  const groups = {};
  const jobTypes = [];
  for (const row of rows) {
    const job = row.job_type;
    const age = getAgeGroup(Number(row.age));
    const key = job + "|" + age;

    if (!jobTypes.includes(job)) jobTypes.push(job);
    if (!groups[key]) groups[key] = { stress: [] };

    groups[key].stress.push(Number(row.stress_level));
  }
  jobTypes.sort();

  const results = {};
  const allStress = [];
  for (const key in groups) {
    results[key] = {
      stress: average(groups[key].stress),
      count: groups[key].stress.length,
    };
    allStress.push(results[key].stress);
  }
  const minStress = Math.min(...allStress);
  const maxStress = Math.max(...allStress);

  let html = "<table class='bubble-grid'>";
  html += "<tr><th></th><th colspan='5'>Age Groups</th></tr>";
  html += "<tr class='header-row'><th class='row-label'>Job Type</th>";
  for (const age of ageGroups) {
    html += "<th>" + age + "</th>";
  }
  html += "</tr>";

  for (let row = 0; row < jobTypes.length; row++) {
    const job = jobTypes[row];
    html += "<tr><td class='row-label'>" + job + "</td>";
    for (let col = 0; col < ageGroups.length; col++) {
      const age = ageGroups[col];
      const result = results[job + "|" + age];
      const delay = (row + col) * 0.08;
      const color = colorFor(result.stress, minStress, maxStress);
      const textColor = (result.stress - minStress) / (maxStress - minStress) > 0.6 ? "white" : "#333";
      html += "<td><div class='bubble' style='background:" + color + "; color:" + textColor + "; animation-delay:" + delay + "s'"
            + " data-key='" + job + "|" + age + "'>"
            + result.stress.toFixed(2) + "</div></td>";
    }
    html += "</tr>";
  }
  html += "</table>";

  html += "<div class='legend'>Average stress level"
        + "<div class='legend-bar' style='background: linear-gradient(to right, "
        + colorFor(minStress, minStress, maxStress) + ", "
        + colorFor((minStress + maxStress) / 2, minStress, maxStress) + ", "
        + colorFor(maxStress, minStress, maxStress) + ")'></div>"
        + "<span>" + minStress.toFixed(2) + "</span><span class='right'>" + maxStress.toFixed(2) + "</span></div>";

  document.getElementById("chart").innerHTML = html;

  for (const cell of document.querySelectorAll(".bubble")) {
    cell.addEventListener("mousemove", function (event) {
      const key = cell.dataset.key;
      const result = results[key];
      const parts = key.split("|");
      showTooltip(
        "<b>" + parts[0] + "</b>, age " + parts[1] + "<br>"
        + "Avg. stress level: " + result.stress.toFixed(4) + "<br>"
        + "People: " + result.count,
        event
      );
    });
    cell.addEventListener("mouseleave", hideTooltip);
  }
}

drawChart().catch(function () {
  document.getElementById("chart").innerHTML =
    "Could not load the CSV. Start the site with <code>python -m http.server</code> "
    + "and open <code>http://localhost:8000</code> (see README.md).";
});
