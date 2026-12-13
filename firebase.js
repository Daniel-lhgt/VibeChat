import { firebaseConfig } from "./firebase-config.example.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const $ = (selector) => document.querySelector(selector);
const modal = $("#authModal");
const form = $("#authForm");
const submit = $("#authSubmit");
const status = $("#authStatus");
const accountButton = $("#accountButton");
let auth = null;
let db = null;
let mode = "signin";
let currentUser = null;

const configured = firebaseConfig &&
  firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_") &&
  firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("YOUR_") &&
  firebaseConfig.appId && !firebaseConfig.appId.startsWith("YOUR_");

function showStatus(message, isError = false) {
  status.textContent = message;
  status.dataset.state = isError ? "error" : "success";
}
function openAuth() {
  modal.classList.add("open");
  $("#authEmail").focus();
}
function closeAuth() {
  modal.classList.remove("open");
  form.reset();
  showStatus("");
}
function setMode(nextMode) {
  mode = nextMode;
  $("#authTitle").textContent = mode === "signup" ? "Create your account" : "Welcome back";
  $("#authSubtitle").textContent = mode === "signup"
    ? "Join your people. Your VibeChat starts here."
    : "Sign in and pick up where you left off.";
  submit.textContent = mode === "signup" ? "Create account" : "Sign in";
  $("#authNameWrap").hidden = mode !== "signup";
  $("#authModeSwitch").textContent = mode === "signup"
    ? "Already have an account? Sign in"
    : "New to VibeChat? Create an account";
  showStatus("");
}
function setAccount(user) {
  currentUser = user;
  if (!accountButton) return;
  accountButton.textContent = user ? (user.displayName || user.email.split("@")[0]) : "Sign in";
  accountButton.title = user ? "Account options" : "Sign in or create an account";
  accountButton.classList.toggle("signed-in", Boolean(user));
  window.dispatchEvent(new CustomEvent("vibechat:auth", {
    detail: user ? { uid: user.uid, email: user.email, displayName: user.displayName || "" } : null
  }));
}

if (!configured) {
  accountButton?.addEventListener("click", () => {
    openAuth();
    showStatus("Firebase is not connected yet. Add your Firebase Web App settings to firebase-config.example.js, then reload.");
  });
  $("#authClose")?.addEventListener("click", closeAuth);
  $("#authModeSwitch")?.addEventListener("click", () => setMode(mode === "signup" ? "signin" : "signup"));
  modal?.addEventListener("click", (event) => { if (event.target === modal) closeAuth(); });
  setMode("signin");
  window.dispatchEvent(new CustomEvent("vibechat:firebase-status", { detail: { configured: false } }));
} else {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    window.VibeChatFirebase = { auth, db };
    onAuthStateChanged(auth, (user) => {
      setAccount(user);
      if (user) closeAuth();
    });
    accountButton?.addEventListener("click", () => {
      if (currentUser) {
        const shouldSignOut = confirm("Sign out of VibeChat?");
        if (shouldSignOut) signOut(auth).catch((error) => showStatus(error.message, true));
      } else openAuth();
    });
    $("#authClose")?.addEventListener("click", closeAuth);
    $("#authModeSwitch")?.addEventListener("click", () => setMode(mode === "signup" ? "signin" : "signup"));
    modal?.addEventListener("click", (event) => { if (event.target === modal) closeAuth(); });
    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = $("#authEmail").value.trim();
      const password = $("#authPassword").value;
      const displayName = $("#authName").value.trim();
      if (!email || !password) return showStatus("Enter your email and password.", true);
      if (mode === "signup" && displayName.length < 2) return showStatus("Enter a name with at least 2 characters.", true);
      if (password.length < 6) return showStatus("Your password must be at least 6 characters.", true);
      submit.disabled = true;
      submit.textContent = mode === "signup" ? "Creating account..." : "Signing in...";
      try {
        if (mode === "signup") {
          const credential = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(credential.user, { displayName });
          await setDoc(doc(db, "users", credential.user.uid), {
            uid: credential.user.uid, displayName, email,
            photoURL: "", bio: "", createdAt: serverTimestamp(), updatedAt: serverTimestamp()
          });
          setAccount(credential.user);
          showStatus("Your account is ready. Welcome to VibeChat!");
        } else {
          await signInWithEmailAndPassword(auth, email, password);
          showStatus("Signed in successfully.");
        }
      } catch (error) {
        const messages = {
          "auth/email-already-in-use": "An account already exists for this email. Try signing in.",
          "auth/invalid-email": "That email address does not look valid.",
          "auth/invalid-credential": "Email or password is incorrect.",
          "auth/weak-password": "Choose a stronger password (at least 6 characters).",
          "auth/network-request-failed": "Network error. Check your connection and try again.",
          "auth/too-many-requests": "Too many attempts. Wait a little and try again."
        };
        showStatus(messages[error.code] || error.message || "Something went wrong. Try again.", true);
      } finally {
        submit.disabled = false;
        submit.textContent = mode === "signup" ? "Create account" : "Sign in";
      }
    });
    setMode("signin");
    window.dispatchEvent(new CustomEvent("vibechat:firebase-status", { detail: { configured: true } }));
  } catch (error) {
    console.error("VibeChat Firebase initialization failed:", error);
    window.dispatchEvent(new CustomEvent("vibechat:firebase-status", { detail: { configured: false, error: error.message } }));
    accountButton?.addEventListener("click", () => { openAuth(); showStatus("Firebase could not start. Check your configuration and authorized domain.", true); });
  }
}

window.addEventListener("keydown", (event) => { if (event.key === "Escape") closeAuth(); });
