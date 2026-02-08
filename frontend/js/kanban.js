const API_URL = "http://localhost:5000/api/bugs";
const token = localStorage.getItem("token");

if (!token) window.location.href = "index.html";

let draggedCard = null;

const channel = window.BroadcastChannel
  ? new BroadcastChannel("bug_updates")
  : null;

/* ================= DRAG & DROP ================= */

function allowDrop(e) {
  e.preventDefault();
}

function drag(e) {
  draggedCard = e.target;
}

async function drop(e) {
  e.preventDefault();

  const column = e.currentTarget;
  const bugId = draggedCard.dataset.id;
  const newStatus = column.id; // open | inProgress | closed

  try {
    const res = await fetch(`${API_URL}/${bugId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    if (!res.ok) throw new Error("Update failed");

    column.querySelector(".cards").appendChild(draggedCard);

    if (channel) channel.postMessage("refresh");

  } catch (err) {
    console.error("Drag update error:", err);
    loadBugs();
  }
}

/* ================= LOAD BUGS ================= */

async function loadBugs() {
  try {
    const res = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const bugs = await res.json();

    ["open", "inProgress", "closed"].forEach(id => {
      document.querySelector(`#${id} .cards`).innerHTML = "";
    });

    bugs.forEach(bug => {
      const card = document.createElement("div");
      card.className = "kanban-card";
      card.draggable = true;
      card.dataset.id = bug._id;
      card.ondragstart = drag;

      card.innerHTML = `
        <strong>${bug.title}</strong><br>
        <small>Status: ${bug.status}</small>
      `;

      if (bug.status && document.querySelector(`#${bug.status} .cards`)) {
        document
          .querySelector(`#${bug.status} .cards`)
          .appendChild(card);
      }
    });

  } catch (err) {
    console.error("Kanban load error:", err);
  }
}

/* ================= SYNC ================= */

if (channel) {
  channel.onmessage = () => loadBugs();
}

/* ================= INIT ================= */

loadBugs();
