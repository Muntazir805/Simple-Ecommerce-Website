import { auth, db } from "../shared/firebase-config.js";
import { escapeHTML } from "../shared/common.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
let editingId = null;
onAuthStateChanged(auth, (user) => {
  if (!user) location.href = "../User/login.html";
  else loadCategories();
});
const form = document.getElementById("categoryForm");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const categoryName = document.getElementById("categoryName").value.trim();
  if (!categoryName) return;
  try {
    if (editingId) {
      await updateDoc(doc(db, "Category", editingId), { categoryName });
      editingId = null;
      document.getElementById("saveBtn").textContent = "Add category";
    } else {
      const ref = await addDoc(collection(db, "Category"), {
        categoryName,
        createdAt: serverTimestamp(),
      });
      await updateDoc(ref, { categoryKey: ref.id });
    }
    form.reset();
    loadCategories();
  } catch (error) {
    alert(error.message);
  }
});
async function loadCategories() {
  const snap = await getDocs(collection(db, "Category"));
  const target = document.getElementById("categoryRows");
  target.innerHTML = "";
  snap.forEach((item) => {
    const name = item.data().categoryName || "";
    target.innerHTML += `<tr><td>${escapeHTML(name)}</td><td class="text-end"><button class="btn btn-sm btn-outline-primary me-1" data-edit="${item.id}">Edit</button><button class="btn btn-sm btn-outline-danger" data-delete="${item.id}">Delete</button></td></tr>`;
  });
  target.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => {
      const item = snap.docs.find((x) => x.id === b.dataset.edit);
      editingId = item.id;
      document.getElementById("categoryName").value =
        item.data().categoryName || "";
      document.getElementById("saveBtn").textContent = "Update category";
    }),
  );
  target.querySelectorAll("[data-delete]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (confirm("Delete this category?")) {
        await deleteDoc(doc(db, "Category", b.dataset.delete));
        loadCategories();
      }
    }),
  );
}
