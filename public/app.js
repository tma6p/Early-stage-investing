const payload = document.querySelector("#payload");
const errorBox = document.querySelector("#error");
const resultsBody = document.querySelector("#results");
const summary = document.querySelector("#summary");

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 2 });

async function loadExample() {
  const response = await fetch("/api/example");
  payload.value = JSON.stringify(await response.json(), null, 2);
}

function escapeHtml(v) {
  return String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

function render(data) {
  const { meta, results } = data;
  summary.innerHTML = `
    <div class="summary-grid">
      <div><span>Distributable pool</span><strong>${money.format(meta.distributablePool)}</strong></div>
      <div><span>Performance weight</span><strong>${pct.format(meta.performanceWeight)}</strong></div>
      <div><span>Investment weight</span><strong>${pct.format(meta.investmentWeight)}</strong></div>
      <div><span>Total investment</span><strong>${money.format(meta.totalInvestment)}</strong></div>
    </div>`;

  resultsBody.innerHTML = results.map(r => `
    <tr>
      <td>${escapeHtml(r.name)}</td>
      <td>${money.format(r.investmentAmount)}</td>
      <td>${money.format(r.weightedContribution)}</td>
      <td>${pct.format(r.contributionShare)}</td>
      <td>${pct.format(r.investmentShare)}</td>
      <td>${pct.format(r.distributionShare)}</td>
      <td><strong>${money.format(r.payout)}</strong></td>
      <td>${r.payoutToInvestmentRatio == null ? "—" : pct.format(r.payoutToInvestmentRatio)}</td>
    </tr>`).join("");
}

async function calculate() {
  errorBox.textContent = "";
  try {
    const response = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(JSON.parse(payload.value))
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Calculation failed.");
    render(data);
  } catch (error) {
    errorBox.textContent = error.message;
  }
}

document.querySelector("#loadExample").addEventListener("click", loadExample);
document.querySelector("#calculate").addEventListener("click", calculate);
loadExample().then(calculate);
