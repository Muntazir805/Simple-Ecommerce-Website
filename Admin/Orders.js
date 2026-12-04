import { auth, db } from "../shared/firebase-config.js";
import { formatPrice, escapeHTML } from "../shared/common.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "../User/login.html";
    return;
  }
  const users = await getDocs(collection(db, "users"));
  const admin = users.docs.find((x) => x.id === user.uid);
  if (!admin || admin.data().role !== "admin") {
    location.href = "../User/home.html";
    return;
  }
  loadOrders();
});
async function loadOrders() {
  const snap = await getDocs(
    query(collection(db, "Orders"), orderBy("createdAt", "desc")),
  );
  const target = document.getElementById("orderRows");
  target.innerHTML = "";
  snap.forEach((item) => {
    const o = item.data();
    target.innerHTML += `<tr><td>${escapeHTML(o.customerName || o.email || "")}</td><td>${escapeHTML(o.contactNo || "")}</td><td>${formatPrice(o.total)}</td><td>${escapeHTML(o.paymentMethod || "")}</td><td><select class="form-select form-select-sm status-select" data-id="${item.id}">${["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`;
  });
  target.querySelectorAll(".status-select").forEach((select) =>
    select.addEventListener("change", async () => {
      await updateDoc(doc(db, "Orders", select.dataset.id), {
        status: select.value,
      });
      alert("Order status updated.");
    }),
  );
}
