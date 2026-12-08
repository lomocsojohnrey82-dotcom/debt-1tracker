const STORAGE_KEY = "debtTrackerRecordsV1";
const peso = n => new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(n) || 0);
const compactUSD = n => "$" + (Number(n) / 1e9).toFixed(1) + "B";
let debts = loadDebts();
let charts = {};

function loadDebts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveDebts() { localStorage.setItem(STORAGE_KEY, JSON.stringify(debts)); }
function remaining(d) { return Math.max(0, Number(d.amount) - Number(d.paid || 0)); }
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}
function openModal() {
  document.getElementById("debtForm").reset();
  document.getElementById("paid").value = 0;
  document.getElementById("formError").textContent = "";
  document.getElementById("debtModal").classList.add("open");
  document.getElementById("debtModal").setAttribute("aria-hidden", "false");
}
function closeModal() {
  document.getElementById("debtModal").classList.remove("open");
  document.getElementById("debtModal").setAttribute("aria-hidden", "true");
}
document.getElementById("openDebtModal").addEventListener("click", openModal);
document.getElementById("emptyAddBtn").addEventListener("click", openModal);
document.getElementById("closeDebtModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
document.getElementById("debtModal").addEventListener("click", e => { if (e.target.id === "debtModal") closeModal(); });

document.getElementById("debtForm").addEventListener("submit", e => {
  e.preventDefault();
  const amount = Number(document.getElementById("amount").value);
  const paid = Number(document.getElementById("paid").value || 0);
  const error = document.getElementById("formError");
  if (!Number.isFinite(amount) || amount <= 0) { error.textContent = "Enter an amount greater than zero."; return; }
  if (!Number.isFinite(paid) || paid < 0 || paid > amount) { error.textContent = "Amount paid must be between zero and the original amount."; return; }
  debts.unshift({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    creditor: document.getElementById("creditor").value.trim(),
    amount, paid, dueDate: document.getElementById("dueDate").value,
    notes: document.getElementById("notes").value.trim(),
    createdAt: new Date().toISOString()
  });
  saveDebts(); renderDebts(); closeModal(); toast("Debt record saved on this device.");
});

function recordPayment(id) {
  const d = debts.find(x => x.id === id); if (!d) return;
  const left = remaining(d);
  if (left <= 0) { toast("This debt is already paid."); return; }
  const raw = prompt(`Remaining balance: ${peso(left)}\nEnter payment amount (PHP):`);
  if (raw === null) return;
  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount <= 0 || amount > left) { toast("Enter a valid payment not greater than the remaining balance."); return; }
  d.paid = Number(d.paid) + amount;
  saveDebts(); renderDebts(); toast("Payment recorded successfully.");
}
function deleteDebt(id) {
  const d = debts.find(x => x.id === id); if (!d) return;
  if (!confirm(`Delete the debt record for "${d.creditor}"? This cannot be undone.`)) return;
  debts = debts.filter(x => x.id !== id); saveDebts(); renderDebts(); toast("Debt record deleted.");
}
function renderDebts() {
  const totalOriginal = debts.reduce((s,d) => s + Number(d.amount), 0);
  const paid = debts.reduce((s,d) => s + Number(d.paid || 0), 0);
  const outstanding = debts.reduce((s,d) => s + remaining(d), 0);
  const active = debts.filter(d => remaining(d) > 0);
  document.getElementById("totalDebt").textContent = peso(outstanding);
  document.getElementById("totalPaid").textContent = peso(paid);
  document.getElementById("activeDebts").textContent = active.length;
  const upcoming = active.filter(d => d.dueDate && new Date(d.dueDate + "T00:00:00") >= new Date(new Date().toDateString())).sort((a,b) => a.dueDate.localeCompare(b.dueDate))[0];
  document.getElementById("nextDue").textContent = upcoming ? new Date(upcoming.dueDate + "T00:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"}) : "—";
  const percent = totalOriginal ? Math.round(paid / totalOriginal * 100) : 0;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressRing").style.background = `conic-gradient(#7138d8 ${percent}%, #eee9f8 ${percent}% 100%)`;
  document.getElementById("progressPaid").textContent = peso(paid);
  document.getElementById("progressRemaining").textContent = peso(outstanding);
  const body = document.getElementById("debtTableBody");
  body.innerHTML = "";
  debts.slice(0, 7).forEach(d => {
    const tr = document.createElement("tr");
    const status = remaining(d) === 0 ? '<span class="status paid-status">PAID</span>' : '<span class="status">ACTIVE</span>';
    const due = d.dueDate ? new Date(d.dueDate + "T00:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"}) : "—";
    tr.innerHTML = `<td>${escapeHTML(d.creditor)}</td><td class="amount-cell">${peso(d.amount)}</td><td class="amount-cell">${peso(remaining(d))}</td><td>${due}</td><td>${status}</td><td><button class="row-actions" title="Record a payment" aria-label="Record a payment">＋</button> <button class="row-actions delete-action" title="Delete debt" aria-label="Delete debt">×</button></td>`;
    tr.querySelector("button").addEventListener("click", () => recordPayment(d.id));
    tr.querySelector(".delete-action").addEventListener("click", () => deleteDebt(d.id));
    body.appendChild(tr);
  });
  document.getElementById("emptyDebts").classList.toggle("show", debts.length === 0);
  document.querySelector(".table-wrap").style.display = debts.length ? "block" : "none";
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
document.getElementById("viewAllBtn").addEventListener("click", () => {
  if (debts.length > 7) toast(`Showing the latest 7 of ${debts.length} debt records.`);
  else toast(debts.length ? "All debt records are displayed." : "No debt records to display yet.");
});

function makeChart(id, labels, data, label, color, type = "line", formatter = v => v) {
  const ctx = document.getElementById(id);
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart(ctx, {
    type,
    data: { labels, datasets: [{ label, data, borderColor: color, backgroundColor: type === "bar" ? color + "bb" : color + "20", borderWidth: 2, fill: type === "line", tension: .32, pointRadius: type === "line" ? 2 : 0, pointHoverRadius: 5, borderRadius: type === "bar" ? 5 : 0 }] },
    options: { responsive: true, maintainAspectRatio: false, interaction: { intersect: false, mode: "index" }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${label}: ${formatter(c.raw)}` } } }, scales: { x: { grid: { display: false }, ticks: { color: "#929bad", maxTicksLimit: 9, font: { size: 10 } } }, y: { grid: { color: "#f0f2f6" }, ticks: { color: "#929bad", font: { size: 10 }, callback: formatter } } } }
  });
}
async function fetchWorldBank(indicator) {
  const url = `https://api.worldbank.org/v2/country/PHL/indicator/${indicator}?format=json&per_page=100`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`World Bank request failed (${response.status})`);
  const json = await response.json();
  if (!Array.isArray(json) || !Array.isArray(json[1])) throw new Error("World Bank returned an unexpected response.");
  return json[1].filter(x => x.value !== null).map(x => ({ year: Number(x.date), value: Number(x.value) })).filter(x => Number.isFinite(x.value)).sort((a,b) => a.year-b.year);
}
async function fetchFrankfurter() {
  const end = new Date();
  const start = new Date(); start.setFullYear(end.getFullYear() - 5);
  const fmt = d => d.toISOString().slice(0,10);
  const url = `https://api.frankfurter.dev/v2/rates?base=USD&quotes=PHP&from=${fmt(start)}&to=${fmt(end)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Frankfurter request failed (${response.status})`);
  const json = await response.json();
  if (!Array.isArray(json)) throw new Error("Frankfurter returned an unexpected response.");
  return json.map(x => ({ date: x.date, rate: Number(x.rate ?? x.PHP) })).filter(x => Number.isFinite(x.rate)).sort((a,b) => a.date.localeCompare(b.date));
}
async function loadPublicData() {
  const status = document.getElementById("apiStatus");
  status.textContent = "Loading public data from World Bank and Frankfurter…";
  const outcomes = await Promise.allSettled([
    fetchWorldBank("DT.DOD.DECT.CD"),
    fetchWorldBank("DT.DOD.DPPG.CD"),
    fetchFrankfurter()
  ]);
  let loaded = 0, messages = [];
  const [total, publicDebt, fx] = outcomes;
  if (total.status === "fulfilled" && total.value.length) {
    const rows = total.value.slice(-20);
    makeChart("externalDebtChart", rows.map(x => x.year), rows.map(x => x.value), "Total external debt", "#7138d8", "line", v => compactUSD(v));
    loaded++;
  } else { messages.push("Total external debt data unavailable"); }
  if (publicDebt.status === "fulfilled" && publicDebt.value.length) {
    const rows = publicDebt.value.slice(-12);
    makeChart("publicDebtChart", rows.map(x => x.year), rows.map(x => x.value), "Public external debt", "#20a477", "bar", v => compactUSD(v));
    loaded++;
  } else { messages.push("Public external debt data unavailable"); }
  if (fx.status === "fulfilled" && fx.value.length) {
    const rows = fx.value.filter((x,i) => i % Math.max(1, Math.ceil(fx.value.length / 35)) === 0).slice(-35);
    makeChart("exchangeChart", rows.map(x => x.date), rows.map(x => x.rate), "PHP per USD", "#4384d8", "line", v => `₱${Number(v).toFixed(2)}`);
    loaded++;
  } else { messages.push("Exchange-rate data unavailable"); }
  status.textContent = loaded === 3 ? "All three public-data charts loaded successfully." : `${loaded} of 3 charts loaded. ${messages.join("; ")}. Check your internet connection or try Refresh data.`;
}
document.getElementById("refreshApis").addEventListener("click", loadPublicData);
renderDebts();
loadPublicData();
