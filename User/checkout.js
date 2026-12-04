import { auth, db } from "../shared/firebase-config.js";
import { DELIVERY_CHARGES } from "../shared/config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  addDoc,
  collection,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";

const cart = JSON.parse(localStorage.getItem("cart") || "[]");
let currentUser = null;
onAuthStateChanged(auth, (user) => {
  if (!user) {
    location.href = "login.html";
    return;
  }
  currentUser = user;
  document.getElementById("email").value = user.email || "";
});

document
  .getElementById("checkoutForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser || !cart.length) {
      alert("Your cart is empty or you are not logged in.");
      return;
    }
    const button = event.submitter;
    button.disabled = true;
    try {
      const subtotal = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0,
      );
      await addDoc(collection(db, "Orders"), {
        userId: currentUser.uid,
        customerName: document.getElementById("customerName").value.trim(),
        email: document.getElementById("email").value.trim(),
        contactNo: document.getElementById("contactNo").value.trim(),
        address: document.getElementById("address").value.trim(),
        items: cart,
        subtotal,
        deliveryCharges: DELIVERY_CHARGES,
        total: subtotal + DELIVERY_CHARGES,
        paymentMethod: "COD",
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      localStorage.removeItem("cart");
      alert("Order placed successfully.");
      location.href = "orders.html";
    } catch (error) {
      alert(error.message);
      button.disabled = false;
    }
  });
