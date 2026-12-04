import { auth, db } from "../shared/firebase-config.js";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";

async function finishLogin(user) {
  if (
    !user.emailVerified &&
    user.providerData[0]?.providerId !== "google.com"
  ) {
    alert("Please verify your email before logging in.");
    return;
  }
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      name: user.displayName || "",
      email: user.email || "",
      contactNo: "",
      imageUrl: user.photoURL || "",
      createdAt: serverTimestamp(),
    });
  }
  window.location.href = "home.html";
}

document
  .getElementById("loginForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const userEmail = document.getElementById("email").value.trim();
      const userPassword = document.getElementById("password").value;
      const result = await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword,
      );
      await finishLogin(result.user);
    } catch (error) {
      alert(error.message);
    }
  });

document.getElementById("googleBtn").addEventListener("click", async () => {
  try {
    const result = await signInWithPopup(auth, new GoogleAuthProvider());
    await finishLogin(result.user);
  } catch (error) {
    alert(error.message);
  }
});
