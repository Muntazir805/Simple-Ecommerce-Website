import { auth, db } from "../shared/firebase-config.js";
import { formatPrice, escapeHTML } from "../shared/common.js";
import {
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  collection,
  getDocs,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "login.html";
    return;
  }
  loadCategories();
  loadProducts();
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await signOut(auth);
  location.href = "login.html";
});

async function loadCategories() {
  const snap = await getDocs(collection(db, "Category"));
  const target = document.getElementById("categories");
  target.innerHTML = `<a class="btn btn-outline-primary category-pill" href="home.html">All products</a>`;
  snap.forEach((item) => {
    const data = item.data();
    target.innerHTML += `<a class="btn btn-outline-primary category-pill" href="Product.html?categoryKey=${encodeURIComponent(item.id)}&categoryName=${encodeURIComponent(data.categoryName || "")}">${escapeHTML(data.categoryName)}</a>`;
  });
}

async function loadProducts() {
  const target = document.getElementById("products");
  const snap = await getDocs(
    query(collection(db, "Products"), orderBy("createdAt", "desc")),
  );
  target.innerHTML = "";
  snap.forEach((item) => {
    const p = item.data();
    target.innerHTML += `<div class="col-6 col-md-4 col-lg-3"><div class="product-card"><img src="${escapeHTML(p.productImageUrl || "")}" alt="${escapeHTML(p.productName)}"><div class="card-body"><h6>${escapeHTML(p.productName)}</h6><p class="text-secondary small">${escapeHTML(p.productDescription || "")}</p><strong>${formatPrice(p.productPrice)}</strong><div class="mt-3"><button class="btn btn-brand btn-sm w-100 add-cart" data-id="${item.id}">Add to cart</button></div></div></div></div>`;
  });
  target
    .querySelectorAll(".add-cart")
    .forEach((button) =>
      button.addEventListener("click", () =>
        addToCart(button.dataset.id, snap),
      ),
    );
}

function addToCart(id, snap) {
  const item = snap.docs.find((docItem) => docItem.id === id);

  if (!item) return;

  const p = item.data();
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  const existing = cart.find((x) => x.id === id);

  if (existing) {
    // Product already exists: increase quantity
    existing.quantity += 1;

    alert(`"${p.productName}" is already in your cart. Quantity increased to ${existing.quantity}.`);
  } else {
    // First time adding this product
    cart.push({
      id,
      name: p.productName,
      price: Number(p.productPrice),
      image: p.productImageUrl || "",
      quantity: 1,
    });

    alert("Product added to cart.");
  }

  localStorage.setItem("cart", JSON.stringify(cart));
}
