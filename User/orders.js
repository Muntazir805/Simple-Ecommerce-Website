import { auth, db } from "../shared/firebase-config.js";
import { formatPrice, escapeHTML } from "../shared/common.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "login.html";
    return;
  }
  const target = document.getElementById("orders");
  try {
    const snap = await getDocs(
      query(
        collection(db, "Orders"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc"),
      ),
    );
    target.innerHTML = "";
    if (snap.empty)
      target.innerHTML = `<div class="panel">You have not placed any orders yet.</div>`;
    snap.forEach((order) => {
      const o = order.data();
      target.innerHTML += `<div class="panel"><div class="d-flex justify-content-between flex-wrap gap-2"><strong>Order #${order.id.slice(0, 8)}</strong><span class="badge text-bg-primary">${escapeHTML(o.status)}</span></div><p class="mb-1 mt-2">${o.items?.length || 0} product type(s) · ${escapeHTML(o.paymentMethod)}</p><strong>${formatPrice(o.total)}</strong></div>`;
    });
  } catch (error) {
    target.textContent = error.message;
  }
});
