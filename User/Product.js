import { auth, db } from "../shared/firebase-config.js";
import { formatPrice, escapeHTML } from "../shared/common.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  collection,
  getDocs,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";

const params = new URLSearchParams(location.search);
const categoryKey = params.get("categoryKey");
document.getElementById("heading").textContent =
  params.get("categoryName") || "Products";

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "login.html";
    return;
  }
  const productsRef = collection(db, "Products");
  const q = categoryKey
    ? query(productsRef, where("productCategoryKey", "==", categoryKey))
    : productsRef;
  const snap = await getDocs(q);
  const target = document.getElementById("products");
  target.innerHTML = "";
  snap.forEach((item) => {
    const p = item.data();
    target.innerHTML += `<div class="col-6 col-md-4 col-lg-3"><div class="product-card"><img src="${escapeHTML(p.productImageUrl || "")}" alt=""><div class="card-body"><h6>${escapeHTML(p.productName)}</h6><p class="small text-secondary">${escapeHTML(p.productDescription || "")}</p><strong>${formatPrice(p.productPrice)}</strong><button class="btn btn-brand btn-sm w-100 mt-3" data-id="${item.id}">Add to cart</button></div></div></div>`;
  });
  target.querySelectorAll("button[data-id]").forEach((button) =>
    button.addEventListener("click", () => {
      const p = snap.docs.find((x) => x.id === button.dataset.id).data();
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const found = cart.find((x) => x.id === button.dataset.id);
      if (found) found.quantity++;
      else
        cart.push({
          id: button.dataset.id,
          name: p.productName,
          price: Number(p.productPrice),
          image: p.productImageUrl || "",
          quantity: 1,
        });
      localStorage.setItem("cart", JSON.stringify(cart));
      alert("Added to cart.");
    }),
  );
});
