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
  limit,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "../User/login.html";
    return;
  }
  const adminDoc = await getDocs(query(collection(db, "users")));
  // Admin role is checked here for a simple assignment. Firestore rules must also protect the data.
  const ownUser = adminDoc.docs.find((item) => item.id === user.uid);
  if (!ownUser || ownUser.data().role !== "admin") {
    alert("Admin access only.");
    location.href = "../User/home.html";
    return;
  }
  loadDashboard();
});
document.getElementById("logoutBtn").addEventListener("click", async () => {
  await signOut(auth);
  location.href = "../User/login.html";
});

async function loadDashboard() {
  const [users, categories, products, orders] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "Category")),
    getDocs(collection(db, "Products")),
    getDocs(collection(db, "Orders")),
  ]);
  document.getElementById("usersCount").textContent = users.size;
  document.getElementById("categoriesCount").textContent = categories.size;
  document.getElementById("productsCount").textContent = products.size;
  document.getElementById("ordersCount").textContent = orders.size;
  const recent = await getDocs(
    query(collection(db, "Orders"), orderBy("createdAt", "desc"), limit(5)),
  );
  const body = document.getElementById("recentOrders");
  body.innerHTML = "";
  recent.forEach((item) => {
    const o = item.data();
    body.innerHTML += `<tr><td>${escapeHTML(o.customerName || o.email || "Customer")}</td><td>${formatPrice(o.total)}</td><td>${escapeHTML(o.status || "Pending")}</td></tr>`;
  });
}
