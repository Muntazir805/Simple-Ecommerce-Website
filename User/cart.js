import { DELIVERY_CHARGES } from "../shared/config.js";
import { formatPrice, escapeHTML } from "../shared/common.js";
const target = document.getElementById("cartItems");
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

function render() {
  target.innerHTML = "";
  if (!cart.length)
    target.innerHTML = `<div class="panel">Your cart is empty. <a href="home.html">Continue shopping</a></div>`;
  cart.forEach((item) => {
    target.innerHTML += `<div class="panel d-flex gap-3 align-items-center flex-wrap"><img src="${escapeHTML(item.image)}" style="width:90px;height:80px;object-fit:cover;border-radius:10px"><div class="flex-grow-1"><strong>${escapeHTML(item.name)}</strong><div>${formatPrice(item.price)}</div></div><div class="d-flex align-items-center gap-2"><button class="btn btn-outline-secondary btn-sm" data-action="minus" data-id="${item.id}">−</button><span>${item.quantity}</span><button class="btn btn-outline-secondary btn-sm" data-action="plus" data-id="${item.id}">+</button><button class="btn btn-outline-danger btn-sm" data-action="remove" data-id="${item.id}">Remove</button></div></div>`;
  });
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const delivery = cart.length ? DELIVERY_CHARGES : 0;
  document.getElementById("subtotal").textContent = formatPrice(subtotal);
  document.getElementById("delivery").textContent = formatPrice(delivery);
  document.getElementById("total").textContent = formatPrice(
    subtotal + delivery,
  );
  document
    .getElementById("checkoutBtn")
    .classList.toggle("disabled", !cart.length);
  localStorage.setItem("cart", JSON.stringify(cart));
}
target.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = cart.find((x) => x.id === button.dataset.id);
  if (button.dataset.action === "plus") item.quantity++;
  if (button.dataset.action === "minus") item.quantity--;
  if (button.dataset.action === "remove" || item.quantity <= 0)
    cart = cart.filter((x) => x.id !== button.dataset.id);
  render();
});
render();
