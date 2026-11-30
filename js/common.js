function splitCSVLine(line) {
  const values = [];
  let current = "";
  let insideQuotes = false;
  for (const char of line) {
    if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

async function loadCSV(path) {
  const response = await fetch(path);
  const text = await response.text();
  const lines = text.trim().split("\n");
  const headers = splitCSVLine(lines[0]);

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitCSVLine(lines[i]);
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j];
    }
    rows.push(row);
  }
  return rows;
}

function average(numbers) {
  let total = 0;
  for (const n of numbers) {
    total += n;
  }
  return total / numbers.length;
}

function mixColors(color1, color2, t) {
  const r = Math.round(color1[0] + (color2[0] - color1[0]) * t);
  const g = Math.round(color1[1] + (color2[1] - color1[1]) * t);
  const b = Math.round(color1[2] + (color2[2] - color1[2]) * t);
  return "rgb(" + r + "," + g + "," + b + ")";
}

function colorFor(value, min, max) {
  const t = (value - min) / (max - min);
  const light = [255, 196, 182];
  const middle = [242, 108, 84];
  const dark = [172, 14, 52];
  if (t < 0.5) {
    return mixColors(light, middle, t * 2);
  }
  return mixColors(middle, dark, (t - 0.5) * 2);
}

function showTooltip(html, event) {
  const tooltip = document.getElementById("tooltip");
  tooltip.innerHTML = html;
  tooltip.style.display = "block";
  tooltip.style.left = event.clientX + 14 + "px";
  tooltip.style.top = event.clientY + 14 + "px";
}

function hideTooltip() {
  document.getElementById("tooltip").style.display = "none";
}
