
/* =========================================
   STAGE 3 — GLOBAL CHART DESIGN SYSTEM
========================================= */

// Global typography
Chart.defaults.color = "#A8B6CC";

Chart.defaults.font.family =
    "'Inter', 'Segoe UI', sans-serif";

Chart.defaults.font.size = 11;

// Smooth chart animations
Chart.defaults.animation = {
    duration: 900,
    easing: "easeOutQuart"
};

// Interaction
Chart.defaults.interaction = {
    mode: "index",
    intersect: false
};

// Legend styling
Chart.defaults.plugins.legend.labels = {
    color: "#DCE7F7",
    padding: 18,
    usePointStyle: true,
    pointStyle: "circle",
    boxWidth: 8,
    boxHeight: 8
};

// Tooltip styling
Chart.defaults.plugins.tooltip = {
    backgroundColor: "rgba(12, 24, 44, 0.96)",
    titleColor: "#54D9F4",
    bodyColor: "#F1F5F9",
    borderColor: "rgba(84, 217, 244, 0.25)",
    borderWidth: 1,
    padding: 13,
    cornerRadius: 10,
    displayColors: true,
    boxPadding: 5,
    titleFont: {
        size: 12,
        weight: "bold"
    },
    bodyFont: {
        size: 11
    }
};

// Line chart styling
Chart.defaults.elements.line = {
    tension: 0.35,
    borderWidth: 2
};

Chart.defaults.elements.point = {
    radius: 3,
    hoverRadius: 6,
    borderWidth: 2
};

// Bar chart styling
Chart.defaults.elements.bar = {
    borderRadius: 7,
    borderSkipped: false
};

// Grid styling
Chart.defaults.scale.grid = {
    color: "rgba(148, 163, 184, 0.10)",
    drawBorder: false
};

// Axis styling
Chart.defaults.scale.ticks = {
    color: "#94A3B8",
    padding: 8
};

/* =========================================
   1. CHURN DETECTION
========================================= */

function isChurned(row) {
  const value = String(row.Churn).trim().toLowerCase();

  return value === "1" ||
         value === "true" ||
         value === "yes";
}


/* =========================================
   2. KPI CALCULATIONS
========================================= */

const totalCustomers = data.length;

const churnedCustomers = data.filter(isChurned).length;
const retainedCustomers = totalCustomers - churnedCustomers;

const churnRate = totalCustomers > 0
  ? churnedCustomers / totalCustomers * 100
  : 0;

const retentionRate = totalCustomers > 0
  ? retainedCustomers / totalCustomers * 100
  : 0;

const cashbackValues = data
  .map(row => Number(row.CashbackAmount))
  .filter(value => Number.isFinite(value));

const averageCashback = cashbackValues.length > 0
  ? cashbackValues.reduce((sum, value) => sum + value, 0) /
    cashbackValues.length
  : null;


/* =========================================
   3. DISPLAY KPI VALUES
========================================= */

document.getElementById("totalCustomers").textContent =
  totalCustomers.toLocaleString();

document.getElementById("churnRate").textContent =
  churnRate.toFixed(1) + "%";

document.getElementById("retentionRate").textContent =
  retentionRate.toFixed(1) + "%";

document.getElementById("averageCashback").textContent =
  averageCashback !== null
    ? averageCashback.toFixed(2)
    : "N/A";


/* =========================================
   4. CATEGORY STATISTICS
========================================= */

const categoryStats = {};

data.forEach(row => {

  const category = String(row.PreferedOrderCat || "Unknown").trim();

  if (!categoryStats[category]) {
    categoryStats[category] = {
      total: 0,
      churned: 0
    };
  }

  categoryStats[category].total++;

  if (isChurned(row)) {
    categoryStats[category].churned++;
  }

});

const labels = Object.keys(categoryStats);

const churnedByCategory = labels.map(
  category => categoryStats[category].churned
);


/* =========================================
   5. CHART COLORS
========================================= */

const chartColors = [
  "#3B82F6",
  "#F59E0B",
  "#22D3E6",
  "#A78BFA",
  "#34D399",
  "#94A3B8"
];


/* =========================================
   6. CHURN RATE TREND - BAR CHART
========================================= */

// Group customers by Tenure

const tenureStats = {};

data.forEach(row => {

  const tenure = Number(row.Tenure);

  if (row.Tenure === null ||
      row.Tenure === undefined ||
      row.Tenure === "" ||
      !Number.isFinite(tenure)) {
    return;
  }

  if (!tenureStats[tenure]) {
    tenureStats[tenure] = {
      total: 0,
      churned: 0
    };
  }

  tenureStats[tenure].total++;

  if (isChurned(row)) {
    tenureStats[tenure].churned++;
  }

});

const tenureLabels = Object.keys(tenureStats)
  .map(Number)
  .sort((a, b) => a - b);

const tenureChurnRates = tenureLabels.map(tenure => {

  const stats = tenureStats[tenure];

  return stats.total > 0
    ? (stats.churned / stats.total) * 100
    : 0;

});

const trendCanvas = document.getElementById("churnTrendChart");

if (trendCanvas) {

  new Chart(trendCanvas, {

    type: "bar",

    data: {

      labels: tenureLabels,

      datasets: [{

        label: "Churn Rate (%)",

        data: tenureChurnRates,

        backgroundColor: "#22D3E6",

        borderColor: "#22D3E6",

        borderWidth: 1,

        borderRadius: 6,

        maxBarThickness: 35

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      plugins: {

        legend: {
          labels: {
            color: "#F1F5F9"
          }
        },

        tooltip: {

          callbacks: {

            label: context =>
              "Churn Rate: " + context.parsed.y.toFixed(1) + "%"

          }

        }

      },

      scales: {

        x: {

          title: {
            display: true,
            text: "Customer Tenure (Months)",
            color: "#94A3B8"
          },

          ticks: {
            color: "#94A3B8"
          },

          grid: {
            display: false
          }

        },

        y: {

          beginAtZero: true,

          max: 100,

          title: {
            display: true,
            text: "Churn Rate (%)",
            color: "#94A3B8"
          },

          ticks: {
            color: "#94A3B8",
            callback: value => value + "%"
          },

          grid: {
            color: "#233653"
          }

        }

      }

    }

  });

}


/* =========================================
   7. CENTER TEXT PLUGIN
========================================= */

const centerTextPlugin = {

  id: "centerText",

  afterDraw(chart) {

    const meta = chart.getDatasetMeta(0);

    if (!meta.data.length) return;

    const ctx = chart.ctx;
    const x = meta.data[0].x;
    const y = meta.data[0].y;

    ctx.save();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#F1F5F9";
    ctx.font = "bold 28px Segoe UI";
    ctx.fillText(churnRate.toFixed(1) + "%", x, y - 8);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "13px Segoe UI";
    ctx.fillText("Overall Churn", x, y + 20);

    ctx.restore();

  }

};


/* =========================================
   8. DOUGHNUT CHART
========================================= */

const categoryCanvas = document.getElementById("churnChart");

if (categoryCanvas) {

  new Chart(categoryCanvas, {

    type: "doughnut",

    plugins: [centerTextPlugin],

    data: {

      labels: labels,

      datasets: [{

        label: "Churned Customers",

        data: churnedByCategory,

        backgroundColor: chartColors,

        borderColor: "#101f38",

        borderWidth: 3,

        hoverOffset: 10

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      cutout: "62%",

      plugins: {

        legend: {

          position: "right",

          labels: {

            color: "#F1F5F9",
            padding: 18,
            usePointStyle: true,
            pointStyle: "circle"

          }

        },

        tooltip: {

          backgroundColor: "#142541",

          titleColor: "#22D3E6",

          bodyColor: "#F1F5F9",

          callbacks: {

            afterLabel(context) {

              const stats = categoryStats[context.label];

              const rate = stats.total > 0
                ? (stats.churned / stats.total * 100).toFixed(1)
                : "0.0";

              return stats.churned + " of " +
                stats.total + " customers churned (" +
                rate + "%)";

            }

          }

        }

      }

    }

  });

}
/* =========================================
   9. CASHBACK DATA PREPARATION
========================================= */

// Separate customers by churn status

const retainedCashback = data
    .filter(row => !isChurned(row))
    .map(row => Number(row.CashbackAmount))
    .filter(value => Number.isFinite(value));

const churnedCashback = data
    .filter(row => isChurned(row))
    .map(row => Number(row.CashbackAmount))
    .filter(value => Number.isFinite(value));


// Calculate median

function calculateMedian(values) {

    if (values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);

    const middle = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {
        return (sorted[middle - 1] + sorted[middle]) / 2;
    }

    return sorted[middle];

}


// Calculate statistics

const retainedMedian = calculateMedian(retainedCashback);
const churnedMedian = calculateMedian(churnedCashback);

const cashbackSummary = document.getElementById(
    "cashbackDistributionSummary"
);

if (cashbackSummary) {

    cashbackSummary.innerHTML = `
        Retained: ${retainedCashback.length} customers |
        Median: ${retainedMedian === null ? "N/A" : retainedMedian.toFixed(2)}
        <br>
        Churned: ${churnedCashback.length} customers |
        Median: ${churnedMedian === null ? "N/A" : churnedMedian.toFixed(2)}
    `;

}
/* =========================================
   10. CASHBACK DISTRIBUTION
   VIOLIN PLOT
========================================= */

const cashbackDistributionCanvas = document.getElementById(
    "cashbackDistributionChart"
);

if (
    cashbackDistributionCanvas &&
    typeof ChartBoxPlot !== "undefined" &&
    retainedCashback.length > 0 &&
    churnedCashback.length > 0
) {

    new Chart(cashbackDistributionCanvas, {

        type: "violin",

        data: {

            labels: [
                "Retained Customers",
                "Churned Customers"
            ],

            datasets: [{

                label: "Cashback Amount",

                data: [
                    retainedCashback,
                    churnedCashback
                ],

                backgroundColor: [
                    "rgba(52, 211, 153, 0.55)",
                    "rgba(245, 158, 11, 0.55)"
                ],

                borderColor: [
                    "#34D399",
                    "#F59E0B"
                ],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    labels: {
                        color: "#F1F5F9"
                    }

                },

                tooltip: {

                    backgroundColor: "#142541",

                    titleColor: "#22D3E6",

                    bodyColor: "#F1F5F9"

                }

            },

            scales: {

                x: {

                    ticks: {
                        color: "#94A3B8"
                    },

                    grid: {
                        display: false
                    }

                },

                y: {

                    beginAtZero: false,

                    title: {

                        display: true,

                        text: "Cashback Amount",

                        color: "#94A3B8"

                    },

                    ticks: {
                        color: "#94A3B8"
                    },

                    grid: {
                        color: "#233653"
                    }

                }

            }

        }

    });

}
/* =========================================
   11. CHURN RATE BY CASHBACK RANGE
   LINE CHART
========================================= */

// Get valid cashback records

const validCashbackRows = data.filter(row => {

    return row.CashbackAmount !== null &&
           row.CashbackAmount !== undefined &&
           row.CashbackAmount !== "" &&
           Number.isFinite(Number(row.CashbackAmount));

});


// Find minimum and maximum cashback

const cashbackNumbers = validCashbackRows.map(
    row => Number(row.CashbackAmount)
);

if (cashbackNumbers.length > 0) {

    const minCashback = Math.min(...cashbackNumbers);

    const maxCashback = Math.max(...cashbackNumbers);


    // Divide cashback into 5 equal-width ranges

    const binCount = minCashback === maxCashback ? 1 : 5;

    const binWidth = (maxCashback - minCashback) / binCount;


    const cashbackBins = Array.from(
        { length: binCount },
        (_, index) => ({

            min: minCashback + index * binWidth,

            max: index === binCount - 1
                ? maxCashback
                : minCashback + (index + 1) * binWidth,

            total: 0,

            churned: 0

        })
    );


    // Assign customers to cashback ranges

    validCashbackRows.forEach(row => {

        const amount = Number(row.CashbackAmount);

        const binIndex = binWidth === 0
            ? 0
            : Math.min(
                binCount - 1,
                Math.floor((amount - minCashback) / binWidth)
            );

        const bin = cashbackBins[binIndex];

        bin.total++;

        if (isChurned(row)) {
            bin.churned++;
        }

    });


    // Calculate churn rate

    const usedBins = cashbackBins.filter(
        bin => bin.total > 0
    );

    const cashbackRangeLabels = usedBins.map(bin => {

        if (bin.min === bin.max) {
            return bin.min.toFixed(2);
        }

        return bin.min.toFixed(2) +
            " - " +
            bin.max.toFixed(2);

    });


    const cashbackChurnRates = usedBins.map(bin => {

        return (bin.churned / bin.total) * 100;

    });


    // Create line chart

    const cashbackChurnCanvas = document.getElementById(
        "cashbackChurnChart"
    );

    if (cashbackChurnCanvas) {

        new Chart(cashbackChurnCanvas, {

            type: "line",

            data: {

                labels: cashbackRangeLabels,

                datasets: [{

                    label: "Churn Rate (%)",

                    data: cashbackChurnRates,

                    borderColor: "#22D3E6",

                    backgroundColor: "rgba(34, 211, 230, 0.15)",

                    borderWidth: 3,

                    pointBackgroundColor: "#F59E0B",

                    pointBorderColor: "#FFFFFF",

                    pointRadius: 6,

                    pointHoverRadius: 9,

                    tension: 0.35,

                    fill: true

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {

                        labels: {
                            color: "#F1F5F9"
                        }

                    },

                    tooltip: {

                        backgroundColor: "#142541",

                        titleColor: "#22D3E6",

                        bodyColor: "#F1F5F9",

                        callbacks: {

                            label: function(context) {

                                const bin = usedBins[context.dataIndex];

                                return [
                                    "Churn Rate: " +
                                    context.parsed.y.toFixed(1) + "%",

                                    "Churned: " + bin.churned,

                                    "Total Customers: " + bin.total

                                ];

                            }

                        }

                    }

                },

                scales: {

                    x: {

                        title: {

                            display: true,

                            text: "Cashback Amount Range",

                            color: "#94A3B8"

                        },

                        ticks: {
                            color: "#94A3B8"
                        },

                        grid: {
                            display: false
                        }

                    },

                    y: {

                        beginAtZero: true,

                        max: 100,

                        title: {

                            display: true,

                            text: "Churn Rate (%)",

                            color: "#94A3B8"

                        },

                        ticks: {

                            color: "#94A3B8",

                            callback: value => value + "%"

                        },

                        grid: {
                            color: "#233653"
                        }

                    }

                }

            }

        });

    }

}

/* =========================================
   12. CUSTOMER CHURN ANALYSIS
   FOUR HORIZONTAL BAR CHARTS
========================================= */

// Helper: Add customer to a group

function addChurnGroup(stats, key, row) {

    if (!stats[key]) {
        stats[key] = {
            total: 0,
            churned: 0
        };
    }

    stats[key].total++;

    if (isChurned(row)) {
        stats[key].churned++;
    }

}


// Helper: Create horizontal churn rate chart

function createHorizontalChurnChart(
    canvasId,
    labels,
    stats,
    color
) {

    const canvas = document.getElementById(canvasId);

    if (!canvas || labels.length === 0) return;

    const groupData = labels.map(label => stats[label]);

    const rates = groupData.map(group =>
        group.total > 0
            ? (group.churned / group.total) * 100
            : 0
    );

    new Chart(canvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Churn Rate (%)",

                data: rates,

                backgroundColor: color,

                borderColor: color,

                borderWidth: 1,

                borderRadius: 7,

                barThickness: 22,

                maxBarThickness: 28

            }]

        },

        options: {

            indexAxis: "y",

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    backgroundColor: "#142541",

                    titleColor: "#22D3E6",

                    bodyColor: "#F1F5F9",

                    callbacks: {

                        label: function(context) {

                            return "Churn Rate: " +
                                context.parsed.x.toFixed(1) + "%";

                        },

                        afterLabel: function(context) {

                            const group = groupData[context.dataIndex];

                            return [
                                "Churned Customers: " + group.churned,
                                "Total Customers: " + group.total,
                                "Retained Customers: " +
                                    (group.total - group.churned)
                            ];

                        }

                    }

                }

            },

            scales: {

                x: {

                    beginAtZero: true,

                    max: 100,

                    title: {

                        display: true,

                        text: "Churn Rate (%)",

                        color: "#94A3B8"

                    },

                    ticks: {

                        color: "#94A3B8",

                        callback: value => value + "%"

                    },

                    grid: {

                        color: "#233653"

                    }

                },

                y: {

                    ticks: {

                        color: "#F1F5F9",

                        font: {
                            size: 12
                        }

                    },

                    grid: {

                        display: false

                    }

                }

            }

        }

    });

}


// =========================================
// 1. CHURN BY SATISFACTION
// =========================================

const satisfactionStats = {};

data.forEach(row => {

    if (
        row.SatisfactionScore === null ||
        row.SatisfactionScore === undefined ||
        row.SatisfactionScore === ""
    ) return;

    const score = Number(row.SatisfactionScore);

    if (!Number.isInteger(score) || score < 1 || score > 5) {
        return;
    }

    addChurnGroup(satisfactionStats, String(score), row);

});

const satisfactionLabels = ["1", "2", "3", "4", "5"]
    .filter(label => satisfactionStats[label]);

createHorizontalChurnChart(

    "satisfactionChurnChart",

    satisfactionLabels,

    satisfactionStats,

    "rgba(59, 130, 246, 0.85)"

);


// =========================================
// 2. CHURN BY COMPLAINT
// =========================================

const complaintStats = {};

data.forEach(row => {

    if (
        row.Complain === null ||
        row.Complain === undefined ||
        row.Complain === ""
    ) return;

    const complaint = String(row.Complain)
        .trim()
        .toLowerCase();

    let label;

    if (["0", "false", "no"].includes(complaint)) {

        label = "No Complaint";

    } else if (["1", "true", "yes"].includes(complaint)) {

        label = "With Complaint";

    } else {

        return;

    }

    addChurnGroup(complaintStats, label, row);

});

const complaintLabels = [
    "No Complaint",
    "With Complaint"
].filter(label => complaintStats[label]);

createHorizontalChurnChart(

    "complaintChurnChart",

    complaintLabels,

    complaintStats,

    "rgba(245, 158, 11, 0.85)"

);


// =========================================
// 3. CHURN BY DAY SINCE LAST ORDER
// =========================================

const lastOrderStats = {};

data.forEach(row => {

    if (
        row.DaySinceLastOrder === null ||
        row.DaySinceLastOrder === undefined ||
        row.DaySinceLastOrder === ""
    ) return;

    const days = Number(row.DaySinceLastOrder);

    if (!Number.isFinite(days) || days < 0) return;

    let label;

    if (days <= 2) {

        label = "0–2 Days";

    } else if (days <= 5) {

        label = "3–5 Days";

    } else if (days <= 8) {

        label = "6–8 Days";

    } else if (days <= 11) {

        label = "9–11 Days";

    } else {

        label = "12+ Days";

    }

    addChurnGroup(lastOrderStats, label, row);

});

const lastOrderLabels = [
    "0–2 Days",
    "3–5 Days",
    "6–8 Days",
    "9–11 Days",
    "12+ Days"
].filter(label => lastOrderStats[label]);

createHorizontalChurnChart(

    "lastOrderChurnChart",

    lastOrderLabels,

    lastOrderStats,

    "rgba(34, 211, 230, 0.85)"

);


// =========================================
// 4. CHURN BY WAREHOUSE TO HOME
// =========================================

const warehouseStats = {};

data.forEach(row => {

    if (
        row.WarehouseToHome === null ||
        row.WarehouseToHome === undefined ||
        row.WarehouseToHome === ""
    ) return;

    const distance = Number(row.WarehouseToHome);

    if (!Number.isFinite(distance) || distance < 0) return;

    let label;

    if (distance <= 10) {

        label = "0–10";

    } else if (distance <= 20) {

        label = "11–20";

    } else if (distance <= 30) {

        label = "21–30";

    } else {

        label = "31+";

    }

    addChurnGroup(warehouseStats, label, row);

});

const warehouseLabels = [
    "0–10",
    "11–20",
    "21–30",
    "31+"
].filter(label => warehouseStats[label]);

createHorizontalChurnChart(

    "warehouseChurnChart",

    warehouseLabels,

    warehouseStats,

    "rgba(167, 139, 250, 0.85)"

);
