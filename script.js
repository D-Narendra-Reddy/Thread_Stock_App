const LOW_LIMIT = 2;
let showLowOnly = false;

let threads = JSON.parse(localStorage.getItem("threads")) || [];

const $ = id => document.getElementById(id);

/* Quantity buttons */
$("plus").onclick = () => $("pieces").value++;
$("minus").onclick = () => $("pieces").value--;

/* LOW toggle */
$("lowBtn").onclick = () => {
  showLowOnly = !showLowOnly;
  $("lowBtn").classList.toggle("active", showLowOnly);
  render();
};

/* Save */
$("save").onclick = () => {
  const no = $("threadNo").value.trim();
  const qty = Number($("pieces").value);

  if (!no || qty === 0) return;

  const item = threads.find(t => t.no === no);
  if (item) item.qty = Math.max(0, item.qty + qty);
  else threads.push({ no, qty });

  $("threadNo").value = "";
  $("pieces").value = 0;

  save();
  toast();
};

/* Search */
$("search").oninput = render;

/* Backup */
$("backup").onclick = () => {
  let csv = "Thread,Pieces\n";
  threads.forEach(t => csv += `${t.no},${t.qty}\n`);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "thread_stock.csv";
  a.click();
};

/* Render */
function render() {
  const q = $("search").value.toLowerCase().trim();

  let data = [...threads]
    .sort((a, b) =>
      (a.qty <= LOW_LIMIT) - (b.qty <= LOW_LIMIT) ||
      a.qty - b.qty
    );

  // 🔴 LOW only toggle
  if (showLowOnly) {
    data = data.filter(t => t.qty <= LOW_LIMIT);
  }

  // 🔍 EXACT search (professional behavior)
  if (q) {
    data = data.filter(t => t.no.toLowerCase() === q);
  }

  $("list").innerHTML = "";
  data.forEach(t => {
    const div = document.createElement("div");
    div.className = `item ${t.qty <= LOW_LIMIT ? "low" : "ok"}`;
    div.innerHTML = `
      <div>
        <b>${t.no}</b><br>
        Pieces: ${t.qty}
      </div>
      <div>
        <button onclick="useOne('${t.no}')">−1</button>
        <button class="delete" onclick="del('${t.no}')">Delete</button>
      </div>
    `;
    $("list").appendChild(div);
  });

  updateSummary();
}

/* Actions */
function useOne(no) {
  const t = threads.find(x => x.no === no);
  if (!t) return;
  t.qty = Math.max(0, t.qty - 1);
  save();
}

function del(no) {
  if (confirm("Delete this thread?")) {
    threads = threads.filter(t => t.no !== no);
    save();
  }
}

function updateSummary() {
  const low = threads.filter(t => t.qty <= LOW_LIMIT).length;
  $("summary").innerText = `Total: ${threads.length} | Low: ${low}`;
}

function save() {
  localStorage.setItem("threads", JSON.stringify(threads));
  render();
}

function toast() {
  $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2000);
}

/* Init */
render();
