

(() => {

  const PASSWORD = "dust";

  const loginScreen = document.getElementById("login-screen");
  const welcomeScreen = document.getElementById("welcome-screen");

  const loginForm = document.getElementById("login-form");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");

  const loginError = document.getElementById("login-error");

  const forgotPasswordButton =
    document.getElementById("forgot-password");

  const recoveryOverlay =
    document.getElementById("recovery-overlay");

  const backButton =
    document.getElementById("back-to-login");

  const bypassButton =
    document.getElementById("bypass-login");

  const continueButton =
    document.getElementById("continue-to-desktop");
  const DEFAULT_USERNAME = "guest";


  usernameInput.value = DEFAULT_USERNAME;

  passwordInput.focus();
passwordInput.title = "dust";
passwordInput.setCustomValidity("dust");

passwordInput.addEventListener("input", () => {
  passwordInput.setCustomValidity("");
});


  function showWelcomeMessage() {

    recoveryOverlay.classList.add("is-hidden");

    loginScreen.classList.add("is-hidden");

    welcomeScreen.classList.remove("is-hidden");

    loginScreen.setAttribute("aria-hidden", "true");
    welcomeScreen.setAttribute("aria-hidden", "false");

    continueButton.focus();
  }



  function openRecovery() {

    loginError.textContent = "";

    recoveryOverlay.classList.remove("is-hidden");

    recoveryOverlay.setAttribute("aria-hidden", "false");

  }


 

  function closeRecovery() {

    recoveryOverlay.classList.add("is-hidden");

    recoveryOverlay.setAttribute("aria-hidden", "true");

    passwordInput.focus();

  }




  loginForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username) {

      loginError.textContent = "Please enter a username.";

      usernameInput.focus();

      return;

    }

    if (password !== PASSWORD) {

      loginError.textContent =
        "Authentication failed. Please try again.";

      passwordInput.value = "";

      passwordInput.focus();

      return;

    }

    loginError.textContent = "";

    showWelcomeMessage();

  });




  forgotPasswordButton.addEventListener("click", openRecovery);

  backButton.addEventListener("click", closeRecovery);

  bypassButton.addEventListener("click", () => {

    loginError.textContent = "";

    showWelcomeMessage();

  });




  document.addEventListener("keydown", (event) => {

    if (
      event.key === "Escape" &&
      !recoveryOverlay.classList.contains("is-hidden")
    ) {

      closeRecovery();

    }

  });



  continueButton.addEventListener("click", () => {

    welcomeScreen.classList.add("is-hidden");

    welcomeScreen.setAttribute("aria-hidden", "true");

    document.body.classList.add("desktop-active");

    Story.desktopReady();

  });
})();