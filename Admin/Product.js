import { auth, db } from "../shared/firebase-config.js";
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
} from "../shared/config.js";
import { uploadImage, formatPrice, escapeHTML } from "../shared/common.js";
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
let oldImage = "";
onAuthStateChanged(auth, (user) => {
  if (!user) location.href = "../User/login.html";
  else {
    loadCategories();
    loadProducts();
  }
});

async function loadCategories() {
  const snap = await getDocs(collection(db, "Category"));
  const select = document.getElementById("category");
  select.innerHTML = `<option value="">Select category</option>`;
  snap.forEach(
    (item) =>
      (select.innerHTML += `<option value="${item.id}">${escapeHTML(item.data().categoryName)}</option>`),
  );
}
document
  .getElementById("productForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = document.getElementById("saveProductBtn");
    button.disabled = true;
    try {
      const categorySelect = document.getElementById("category");
      const categoryKey = categorySelect.value;
      const productCategory =
        categorySelect.options[categorySelect.selectedIndex].text;
      const file = document.getElementById("ppicture").files[0];
      const productImageUrl = file
        ? await uploadImage(
            file,
            CLOUDINARY_CLOUD_NAME,
            CLOUDINARY_UPLOAD_PRESET,
          )
        : oldImage;
      if (!productImageUrl && !editingId)
        throw new Error("Please select a product image.");
      const data = {
        productName: document.getElementById("pname").value.trim(),
        productPrice: Number(document.getElementById("pprice").value),
        productDescription: document
          .getElementById("pdescription")
          .value.trim(),
        productCategory,
        productCategoryKey: categoryKey,
        productImageUrl,
      };
      if (editingId) await updateDoc(doc(db, "Products", editingId), data);
      else
        await addDoc(collection(db, "Products"), {
          ...data,
          createdAt: serverTimestamp(),
        });
      resetForm();
      loadProducts();
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });
function resetForm() {
  editingId = null;
  oldImage = "";
  document.getElementById("productForm").reset();
  document.getElementById("saveProductBtn").textContent = "Add product";
  document.getElementById("cancelEdit").classList.add("d-none");
}
document.getElementById("cancelEdit").addEventListener("click", resetForm);

async function loadProducts() {
  const snap = await getDocs(collection(db, "Products"));
  const target = document.getElementById("productRows");
  target.innerHTML = "";
  snap.forEach((item) => {
    const p = item.data();
    target.innerHTML += `<tr><td><img src="${escapeHTML(p.productImageUrl || "")}" alt="" width="55" height="45" style="object-fit:cover;border-radius:8px"></td><td>${escapeHTML(p.productName)}</td><td>${escapeHTML(p.productCategory)}</td><td>${formatPrice(p.productPrice)}</td><td><button class="btn btn-sm btn-outline-primary me-1" data-edit="${item.id}">Edit</button><button class="btn btn-sm btn-outline-danger" data-delete="${item.id}">Delete</button></td></tr>`;
  });
  target.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => {
      const p = snap.docs.find((x) => x.id === b.dataset.edit);
      const data = p.data();
      editingId = p.id;
      oldImage = data.productImageUrl || "";
      document.getElementById("pname").value = data.productName || "";
      document.getElementById("pprice").value = data.productPrice || "";
      document.getElementById("pdescription").value =
        data.productDescription || "";
      document.getElementById("category").value = data.productCategoryKey || "";
      document.getElementById("saveProductBtn").textContent = "Update product";
      document.getElementById("cancelEdit").classList.remove("d-none");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }),
  );
  target.querySelectorAll("[data-delete]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (confirm("Delete this product?")) {
        await deleteDoc(doc(db, "Products", b.dataset.delete));
        loadProducts();
      }
    }),
  );
}
