const API_BASE = "http://localhost:5000/api";
const token = localStorage.getItem("token");

if (!token) window.location.href = "index.html";

const headers = { Authorization: `Bearer ${token}` };

const channel = window.BroadcastChannel
  ? new BroadcastChannel("bug_updates")
  : null;

/* ================= LOAD STATS ================= */
async function loadStats() {
  const res = await fetch(`${API_BASE}/bugs`, { headers });
  const bugs = await res.json();

  document.getElementById("openBugs").innerText =
    bugs.filter(b => b.status === "open").length;

  document.getElementById("inProgress").innerText =
    bugs.filter(b => b.status === "inProgress").length;

  document.getElementById("closedBugs").innerText =
    bugs.filter(b => b.status === "closed").length;
}

/* ================= RECENT ISSUES ================= */
async function loadRecentIssues() {
  const res = await fetch(`${API_BASE}/bugs`, { headers });
  const bugs = await res.json();

  const tbody = document.getElementById("recentIssues");
  tbody.innerHTML = "";

  bugs.slice(-5).reverse().forEach(bug => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${bug.title}</td>
      <td>${bug.status}</td>
      <td>${bug.priority}</td>
    `;
    tbody.appendChild(tr);
  });
}

/* ================= SYNC ================= */
if (channel) {
  channel.onmessage = () => {
    loadStats();
    loadRecentIssues();
  };
}

/* ================= INIT ================= */
loadStats();
loadRecentIssues();
