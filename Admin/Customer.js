import { auth, db } from "../shared/firebase-config.js";
import { escapeHTML } from "../shared/common.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  collection,
  getDocs,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "../User/login.html";
    return;
  }
  const own = await getDocs(collection(db, "users"));
  const admin = own.docs.find((x) => x.id === user.uid);
  if (!admin || admin.data().role !== "admin") {
    location.href = "../User/home.html";
    return;
  }
  const target = document.getElementById("customerRows");
  target.innerHTML = "";
  own.forEach((item) => {
    const u = item.data();
    target.innerHTML += `<tr><td>${escapeHTML(u.name || "")}</td><td>${escapeHTML(u.email || "")}</td><td>${escapeHTML(u.contactNo || "")}</td></tr>`;
  });
});
