const API_URL = "https://script.google.com/macros/s/AKfycbzONSeNoDmwVtNkgFqO4gPvRJfIMVP2xqNp40S7kHd6bk5UqjZlax9wwvryHBQ26TZn/exec";

const tbody = document.querySelector("tbody");

function attachRowListeners() {
  const tableRows = document.querySelectorAll("tbody tr");

  tableRows.forEach(function (row) {
    if (row.classList.contains("loading-row")) return;

    const id = row.dataset.id;
    const remainingCell = row.children[3];
    const consumeInput = row.children[4]?.querySelector("input");
    const dateInput = row.children[5]?.querySelector("input");

    if (!id || !remainingCell || !consumeInput || !dateInput) return;
     
    const deleteBtn = row.querySelector(".delete-btn");
if (deleteBtn) {
  deleteBtn.addEventListener("click", async function () {
    if (!id) return;

    deleteBtn.disabled = true;
    deleteBtn.textContent = "Deleting...";

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", id }),
      });

      const data = await res.json();
      if (!data.ok) {
        console.error("Delete error:", data.error);
        deleteBtn.disabled = false;
        deleteBtn.textContent = "Delete";
        return;
      }

      row.remove();
    } catch (err) {
      console.error("Delete POST failed:", err);
      deleteBtn.disabled = false;
      deleteBtn.textContent = "Delete";
    }
  });
}

    let baseRemaining = Number(remainingCell.textContent) || 0;

    async function syncRow() {
      try {
        const consumption = Math.max(0, Number(consumeInput.value) || 0);
        const nextRemaining = Math.max(0, baseRemaining - consumption);
        const deductedDate = dateInput.value || new Date().toISOString().slice(0, 10);

        dateInput.value = deductedDate;
        remainingCell.textContent = nextRemaining;

        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "update",
            id,
            remaining: nextRemaining,
            consumption,
            deducted_date: deductedDate,
          }),
        });

        const data = await res.json();
        if (!data.ok) {
          console.error("Update error:", data.error);
          return;
        }

        baseRemaining = nextRemaining;
      } catch (err) {
        console.error("Update POST failed:", err);
      }
    }

    consumeInput.addEventListener("change", syncRow);
    dateInput.addEventListener("change", syncRow);
  });
}

async function loadGroceries() {
    tbody.innerHTML = `
    <tr class="loading-row">
      <td colspan="6">Loading groceries...</td>
    </tr>
  `;
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    if (!data.ok) {
      console.error("Load error:", data.error);
      return;
    }

    tbody.innerHTML = "";

    data.items.forEach((item, index) => {
      const tr = document.createElement("tr");
      tr.dataset.id = item.id;
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${item.items || item.item || ""}</td>
        <td>${item.unit || ""}</td>
        <td>${Number(item.remaining) || 0}</td>
        <td><input type="number" min="0" step="any" value="${Number(item.consumption) || 0}" /></td>
        <td><input type="date" value="${item["deducted date"] || item.deducted_date || ""}" /></td>
        <td><button type="button" class="delete-btn">Delete</button></td>
      `;
      tbody.appendChild(tr);
    });

    attachRowListeners(); //
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

loadGroceries();

// THE POP UP
const addBtn = document.getElementById("addGrocery");
const modal = document.getElementById("groceryModal");
const cancelBtn = document.getElementById("cancelGrocery");
const form = document.getElementById("groceryForm");

addBtn.addEventListener("click", () => {
  form.reset();
  modal.showModal();
});

cancelBtn.addEventListener("click", () => {
  modal.close();
});

// ----------------------------------------------------
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    action: "add",
    item: document.getElementById("itemInput").value.trim(),
    unit: document.getElementById("unitInput").value.trim(),
    remaining: Number(document.getElementById("remainingInput").value) || 0,
  };

  if (!payload.item || !payload.unit) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  try {
    
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!data.ok) {
      console.error("Add error:", data.error);
      return;
    }

    modal.close();
    form.reset();
    await loadGroceries();
  } catch (err) {
    console.error("POST failed:", err);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Add";
  }
});
