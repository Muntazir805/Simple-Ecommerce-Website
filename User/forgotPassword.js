import { auth } from "../shared/firebase-config.js";
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
document
  .getElementById("resetForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await sendPasswordResetEmail(
        auth,
        document.getElementById("email").value.trim(),
      );
      alert("Password reset email sent.");
    } catch (error) {
      alert(error.message);
    }
  });
