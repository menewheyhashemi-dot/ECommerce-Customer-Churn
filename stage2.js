/* =========================================================
   CHURN DASHBOARD — STAGE 2 ENHANCEMENTS
   Executive insights + shared Chart.js styling.
   This file does not replace the original chart calculations.
========================================================= */

(function () {
  "use strict";

  const rows = typeof data !== "undefined" && Array.isArray(data) ? data : [];

  function isChurnedStage2(row) {
    const value = String(row.Churn).trim().toLowerCase();
    return value === "1" || value === "true" || value === "yes";
  }

  function percent(churned, total) {
    return total > 0 ? (churned / total) * 100 : 0;
  }

  function summarize(keyFn) {
    const groups = new Map();

    rows.forEach(row => {
      const key = keyFn(row);
      if (key === null || key === undefined || key === "") return;

      if (!groups.has(key)) groups.set(key, { total: 0, churned: 0 });
      const group = groups.get(key);
      group.total += 1;
      if (isChurnedStage2(row)) group.churned += 1;
    });

    return Array.from(groups, ([label, stats]) => ({
      label,
      ...stats,
      rate: percent(stats.churned, stats.total)
    }));
  }

  function addInsight(container, label, value, note, icon, tone) {
    const card = document.createElement("article");
    card.className = "insight-card " + (tone || "");
    card.innerHTML = `
      <div class="insight-top">
        <span class="insight-label"></span>
        <span class="insight-icon"><i class="${icon}"></i></span>
      </div>
      <strong class="insight-value"></strong>
      <small class="insight-note"></small>
    `;
    card.querySelector(".insight-label").textContent = label;
    card.querySelector(".insight-value").textContent = value;
    card.querySelector(".insight-note").textContent = note;
    container.appendChild(card);
  }

  function renderExecutiveInsights() {
    const container = document.getElementById("insightsGrid");
    if (!container || rows.length === 0) return;

    const churned = rows.filter(isChurnedStage2).length;
    const overallRate = percent(churned, rows.length);

    const categories = summarize(row => {
      const value = String(row.PreferedOrderCat || "").trim();
      return value || null;
    }).filter(group => group.total >= 3).sort((a, b) => b.rate - a.rate);

    const satisfaction = summarize(row => {
      const score = Number(row.SatisfactionScore);
      return Number.isInteger(score) && score >= 1 && score <= 5 ? score : null;
    }).sort((a, b) => b.rate - a.rate);

    const complaints = summarize(row => {
      const value = String(row.Complain).trim().toLowerCase();
      if (["1", "true", "yes"].includes(value)) return "With complaint";
      if (["0", "false", "no"].includes(value)) return "No complaint";
      return null;
    });

    container.replaceChildren();

    addInsight(
      container,
      "Overall churn rate",
      overallRate.toFixed(1) + "%",
      `${churned.toLocaleString()} of ${rows.length.toLocaleString()} customers churned`,
      "fa-solid fa-chart-line",
      "insight-cyan"
    );

    if (categories.length) {
      const top = categories[0];
      addInsight(
        container,
        "Highest-churn category",
        top.label,
        `${top.rate.toFixed(1)}% churn · ${top.total} customers in this category`,
        "fa-solid fa-layer-group",
        "insight-purple"
      );
    }

    if (satisfaction.length) {
      const top = satisfaction[0];
      addInsight(
        container,
        "Highest-churn satisfaction score",
        `Score ${top.label}`,
        `${top.rate.toFixed(1)}% churn · ${top.churned} of ${top.total} customers`,
        "fa-solid fa-star",
        "insight-amber"
      );
    }

    const withComplaint = complaints.find(group => group.label === "With complaint");
    const noComplaint = complaints.find(group => group.label === "No complaint");
    if (withComplaint && noComplaint) {
      const difference = withComplaint.rate - noComplaint.rate;
      const direction = difference >= 0 ? "higher" : "lower";
      addInsight(
        container,
        "Complaint comparison",
        `${Math.abs(difference).toFixed(1)} pp`,
        `Churn is ${direction} for customers with complaints (${withComplaint.rate.toFixed(1)}% vs ${noComplaint.rate.toFixed(1)}%)`,
        "fa-solid fa-comments",
        "insight-green"
      );
    }
  }

  function applyChartDefaults() {
    if (typeof Chart === "undefined") return;

    Chart.defaults.font.family = '"Inter", "Segoe UI", Arial, sans-serif';
    Chart.defaults.font.size = 11;
    Chart.defaults.color = "#a9b8d0";
    Chart.defaults.animation.duration = 650;
    Chart.defaults.interaction.mode = "nearest";
    Chart.defaults.interaction.intersect = false;
    Chart.defaults.plugins.tooltip.backgroundColor = "rgba(8, 15, 30, 0.96)";
    Chart.defaults.plugins.tooltip.titleColor = "#65e2f5";
    Chart.defaults.plugins.tooltip.bodyColor = "#edf3ff";
    Chart.defaults.plugins.tooltip.borderColor = "rgba(101, 226, 245, 0.28)";
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 10;
    Chart.defaults.plugins.tooltip.displayColors = true;
    Chart.defaults.plugins.legend.labels.color = "#c5d2e7";
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.legend.labels.padding = 14;
  }

  applyChartDefaults();
  renderExecutiveInsights();
})();
