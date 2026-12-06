// =========================================================
// CUSTOMER TABLE — search + status/category filters
// =========================================================

const tableContainer = document.getElementById("tableContainer");
const searchBox = document.getElementById("searchBox");
const rowCount = document.getElementById("rowCount");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const headerSearch = document.getElementById("headerSearch");

const columns = [
  "Tenure",
  "WarehouseToHome",
  "PreferedOrderCat",
  "SatisfactionScore",
  "Complain",
  "DaySinceLastOrder",
  "CashbackAmount",
  "Churn"
];

function tableIsChurned(row) {
  const value = String(row.Churn).trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

function populateCategoryFilter() {
  if (!categoryFilter) return;

  const categories = [...new Set(
    data.map(row => String(row.PreferedOrderCat || "").trim()).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

function renderTable(rows) {
  if (!tableContainer) return;

  tableContainer.innerHTML = "";

  if (rowCount) {
    rowCount.textContent = `Showing ${rows.length.toLocaleString()} of ${data.length.toLocaleString()} customers`;
  }

  if (rows.length === 0) {
    const message = document.createElement("p");
    message.className = "no-results";
    message.textContent = "No matching customers found.";
    tableContainer.appendChild(message);
    return;
  }

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  columns.forEach(column => {
    const th = document.createElement("th");
    th.textContent = column === "CashbackAmount" ? "Cashback Amount" : column;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  rows.forEach(row => {
    const tr = document.createElement("tr");

    columns.forEach(column => {
      const td = document.createElement("td");
      const value = row[column];
      td.textContent = value === null || value === undefined || value === ""
        ? "—"
        : value;
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  tableContainer.appendChild(table);
}

function filterRows() {
  const query = searchBox ? searchBox.value.trim().toLowerCase() : "";
  const status = statusFilter ? statusFilter.value : "all";
  const category = categoryFilter ? categoryFilter.value : "all";

  const filtered = data.filter(row => {
    const matchesSearch = !query || columns.some(column =>
      String(row[column] ?? "").toLowerCase().includes(query)
    );

    const matchesStatus =
      status === "all" ||
      (status === "churned" && tableIsChurned(row)) ||
      (status === "retained" && !tableIsChurned(row));

    const matchesCategory =
      category === "all" ||
      String(row.PreferedOrderCat || "").trim() === category;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  renderTable(filtered);
}

populateCategoryFilter();
renderTable(data);

if (searchBox) searchBox.addEventListener("input", filterRows);
if (statusFilter) statusFilter.addEventListener("change", filterRows);
if (categoryFilter) categoryFilter.addEventListener("change", filterRows);

if (headerSearch && searchBox) {
  headerSearch.addEventListener("input", () => {
    searchBox.value = headerSearch.value;
    filterRows();
  });
}
