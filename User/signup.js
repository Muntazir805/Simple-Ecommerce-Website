import { auth, db } from "../shared/firebase-config.js";
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
} from "../shared/config.js";
import { uploadImage } from "../shared/common.js";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
import {
  doc,
  setDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";

document
  .getElementById("signupForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    try {
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const contactNo = document.getElementById("contactNo").value.trim();
      const file = document.getElementById("imageUpload").files[0];

      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      let imageUrl = "";
      if (file)
        imageUrl = await uploadImage(
          file,
          CLOUDINARY_CLOUD_NAME,
          CLOUDINARY_UPLOAD_PRESET,
        );

      await setDoc(doc(db, "users", credential.user.uid), {
        name,
        email,
        contactNo,
        imageUrl,
        createdAt: serverTimestamp(),
      });
      await sendEmailVerification(credential.user);
      alert("Account created. Please verify your email, then log in.");
      window.location.href = "login.html";
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });
