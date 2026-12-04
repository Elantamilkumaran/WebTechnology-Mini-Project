const CATEGORIES = ["Textiles", "Food & Snacks", "Electronics", "Home & Kitchen", "Stationery", "Others"];
const AREAS = ["Gandhipuram", "RS Puram", "Saibaba Colony", "Peelamedu", "Ukkadam", "Singanallur"];
const KEY = "cbz_products";

const SAMPLE = [
  {id:1, shop:"Kovai Cotton House", phone:"9876543210", name:"Handloom cotton saree", price:1450, category:"Textiles", area:"RS Puram", image:""},
  {id:2, shop:"Annapoorna Sweets", phone:"9876501234", name:"Mysore pak, 500 g", price:320, category:"Food & Snacks", area:"Gandhipuram", image:""},
  {id:3, shop:"Peelamedu Electricals", phone:"9876512345", name:"LED bulb pack of 4", price:280, category:"Electronics", area:"Peelamedu", image:""},
  {id:4, shop:"Ukkadam Steel Mart", phone:"9876523456", name:"Pressure cooker, 5 L", price:1850, category:"Home & Kitchen", area:"Ukkadam", image:""},
  {id:5, shop:"Saibaba Stationers", phone:"9876534567", name:"Notebook set of 6", price:240, category:"Stationery", area:"Saibaba Colony", image:""}
];

let products = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return SAMPLE;
}
function save() { localStorage.setItem(KEY, JSON.stringify(products)); }

const $ = id => document.getElementById(id);
const grid = $("grid"), search = $("search"), category = $("category"), area = $("area");

function fillSelect(el, items, firstLabel) {
  el.innerHTML = (firstLabel ? `<option value="">${firstLabel}</option>` : "") +
    items.map(i => `<option>${i}</option>`).join("");
}
fillSelect(category, CATEGORIES, "All categories");
fillSelect(area, AREAS, "All areas");
fillSelect($("formCategory"), CATEGORIES);
fillSelect($("formArea"), AREAS);

// Escape text so shop-entered values cannot inject HTML
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function waLink(p) {
  const msg = `Hi ${p.shop}, I saw "${p.name}" (₹${p.price}) on Coimbatore Bazaar. Is it available?`;
  return `https://wa.me/91${p.phone}?text=${encodeURIComponent(msg)}`;
}

function render() {
  const q = search.value.trim().toLowerCase();
  const list = products.filter(p =>
    (!q || p.name.toLowerCase().includes(q) || p.shop.toLowerCase().includes(q)) &&
    (!category.value || p.category === category.value) &&
    (!area.value || p.area === area.value));

  $("count").textContent = `${list.length} product${list.length === 1 ? "" : "s"} found`;

  if (!list.length) {
    grid.innerHTML = `<div class="empty">No products match. Try a different search, or add your own below.</div>`;
    return;
  }
  grid.innerHTML = list.map(p => `
    <article class="card">
      <img src="${p.image ? esc(p.image) : "https://placehold.co/400x300/e3dfd3/1f2a5a?text=" + encodeURIComponent(p.category)}" alt="${esc(p.name)}" loading="lazy">
      <div class="body">
        <h3>${esc(p.name)}</h3>
        <div class="price">₹${Number(p.price).toLocaleString("en-IN")}</div>
        <div class="meta">${esc(p.shop)}, ${esc(p.area)}</div>
        <div class="actions">
          <a class="wa" href="${waLink(p)}" target="_blank" rel="noopener">Enquire on WhatsApp</a>
          <button class="del" data-id="${p.id}" aria-label="Delete ${esc(p.name)}">Delete</button>
        </div>
      </div>
    </article>`).join("");
}

[search, category, area].forEach(el => el.addEventListener("input", render));

grid.addEventListener("click", e => {
  const btn = e.target.closest(".del");
  if (!btn || !confirm("Delete this product?")) return;
  products = products.filter(p => p.id !== Number(btn.dataset.id));
  save(); render();
});

$("form").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  products.unshift({ id: Date.now(), ...d, price: Number(d.price) });
  save(); render();
  e.target.reset();
  location.hash = "products";
});

render();
