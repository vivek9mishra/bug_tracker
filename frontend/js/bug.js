const API_URL = "http://localhost:5000/api/bugs";
const token = localStorage.getItem("token");

if (!token) window.location.href = "index.html";

const bugForm = document.getElementById("bug-form");
const bugTableBody = document.querySelector("#bug-table tbody");

const titleInput = document.getElementById("bug-title");
const descInput = document.getElementById("bug-description");
const priorityInput = document.getElementById("bug-priority");
const statusInput = document.getElementById("bug-status");

// SINGLE CHANNEL
const channel = window.BroadcastChannel
  ? new BroadcastChannel("bug_updates")
  : null;

/* ================= LOAD BUGS ================= */
async function loadBugs() {
  bugTableBody.innerHTML = "";

  try {
    const res = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const bugs = await res.json();

    bugs.forEach((bug, index) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${bug.title}</td>
        <td>${bug.description}</td>
        <td>${bug.priority}</td>
        <td>${bug.status}</td>
        <td>
          <button onclick="deleteBug('${bug._id}')">Delete</button>
        </td>
      `;
      bugTableBody.appendChild(tr);
    });

  } catch (err) {
    console.error("Load bug error:", err);
  }
}

/* ================= ADD BUG ================= */
bugForm.onsubmit = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title: titleInput.value,
        description: descInput.value,
        priority: priorityInput.value,
        status: statusInput.value   // already open / inProgress / closed
      })
    });

    if (!res.ok) throw new Error("Bug add failed");

    bugForm.reset();
    loadBugs();

    // 🔥 THIS IS THE MOST IMPORTANT LINE
    if (channel) channel.postMessage("refresh");

  } catch (err) {
    console.error("Add bug error:", err);
  }
};

/* ================= DELETE ================= */
async function deleteBug(id) {
  await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });

  loadBugs();
  if (channel) channel.postMessage("refresh");
}

/* ================= INIT ================= */
loadBugs();
