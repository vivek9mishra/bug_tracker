const toggleAuth = document.getElementById("toggleAuth");
const toggleText = document.getElementById("toggleText");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const authBtn = document.getElementById("authBtn");
const popup = document.getElementById("popup");

const emailField = document.getElementById("email");
const passwordField = document.getElementById("password");
const nameField = document.getElementById("name");
const dobField = document.getElementById("dob");
const contactField = document.getElementById("contact");

let isLogin = true;
const API_URL = "http://localhost:5000/api/auth";

/* ===== popup ===== */
function showPopup(msg, type) {
  popup.innerText = msg;
  popup.className = `popup ${type}`;
  popup.classList.remove("hidden");
  setTimeout(() => popup.classList.add("hidden"), 3000);
}

/* ===== password validation (UPDATED) ===== */
function strongPassword(password) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{6,}$/.test(
    password
  );
}

/* ===== toggle ===== */
toggleAuth.addEventListener("click", () => {
  isLogin = !isLogin;
  popup.classList.add("hidden");

  if (isLogin) {
    formTitle.innerText = "Login";
    formSubtitle.innerText = "Login to continue";
    authBtn.innerText = "Login";

    nameField.classList.add("hidden");
    dobField.classList.add("hidden");
    contactField.classList.add("hidden");

    toggleText.innerText = "New here?";
    toggleAuth.innerText = "Create account";
  } else {
    formTitle.innerText = "Sign Up";
    formSubtitle.innerText = "Create a new account";
    authBtn.innerText = "Sign Up";

    nameField.classList.remove("hidden");
    dobField.classList.remove("hidden");
    contactField.classList.remove("hidden");

    toggleText.innerText = "Already have an account?";
    toggleAuth.innerText = "Login";
  }
});

/* ===== AUTH ===== */
authBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  const email = emailField.value.trim();
  const password = passwordField.value.trim();

  if (!email || !password) {
    showPopup("Email and password are required", "error");
    return;
  }

  try {
    if (!isLogin) {
      // 🔐 SIGNUP

      if (!strongPassword(password)) {
        showPopup(
          "Password must have uppercase, lowercase, number & special symbol (min 6 chars)",
          "error"
        );
        return;
      }

      const res = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameField.value.trim(),
          dob: dobField.value,
          contact: contactField.value.trim(),
          email,
          password
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      showPopup("Signup successful. Please login.", "success");
      toggleAuth.click();
    } else {
      // 🔑 LOGIN
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      localStorage.setItem("token", data.token);
      showPopup("Login successful", "success");

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1200);
    }
  } catch (err) {
    showPopup(err.message, "error");
  }
});
