(function (ns) {
  const FIELD_MAP = {
    fullName: { input: "regFullName", err: "errFullName" },
    username: { input: "regUsername", err: "errUsername" },
    phone: { input: "regPhone", err: "errPhone" },
    email: { input: "regEmail", err: "errEmail" },
    password: { input: "regPassword", err: "errPassword" },
    confirmPassword: { input: "regConfirmPassword", err: "errConfirmPassword" }
  };

  function collectPayload() {
    return {
      fullName: document.getElementById("regFullName").value,
      username: document.getElementById("regUsername").value,
      phone: document.getElementById("regPhone").value,
      email: document.getElementById("regEmail").value,
      password: document.getElementById("regPassword").value,
      confirmPassword: document.getElementById("regConfirmPassword").value
    };
  }

  function applyFieldStates(errors, onlyTouchedKey) {
    Object.keys(FIELD_MAP).forEach(function (key) {
      if (onlyTouchedKey && key !== onlyTouchedKey) {
        return;
      }
      const inputEl = document.getElementById(FIELD_MAP[key].input);
      const errEl = document.getElementById(FIELD_MAP[key].err);
      if (!inputEl || !errEl) {
        return;
      }
      if (errors[key]) {
        inputEl.classList.add("is-invalid");
        inputEl.classList.remove("is-valid");
        errEl.textContent = errors[key];
      } else {
        inputEl.classList.remove("is-invalid");
        inputEl.classList.add("is-valid");
      }
    });
  }

  function bindRegisterForm() {
    const form = document.getElementById("registerForm");
    if (!form) {
      return;
    }

    Object.keys(FIELD_MAP).forEach(function (key) {
      const inputEl = document.getElementById(FIELD_MAP[key].input);
      if (!inputEl) {
        return;
      }
      inputEl.addEventListener("blur", function () {
        if (!inputEl.value.trim() && key !== "confirmPassword") {
          return;
        }
        const validation = ns.auth.validateRegistrationInput(collectPayload());
        applyFieldStates(validation.errors, key);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const payload = collectPayload();
      const result = ns.auth.registerCustomer(payload);
      if (!result.ok) {
        applyFieldStates(result.errors, null);
        ns.ui.showToast("Vui lòng kiểm tra lại các thông tin chưa hợp lệ.", "warning");
        return;
      }

      ns.auth.setFlashMessage(
        `Đăng ký thành công tài khoản @${result.user.username}! Mời bạn đăng nhập.`,
        "success"
      );
      window.location.href = `login.html?username=${encodeURIComponent(result.user.username)}`;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindRegisterForm();
    const toggleBtn = document.getElementById("toggleRegPwdBtn");
    const pwdInput = document.getElementById("regPassword");
    const confirmInput = document.getElementById("regConfirmPassword");
    if (toggleBtn && pwdInput && confirmInput) {
      toggleBtn.addEventListener("click", function () {
        const showing = pwdInput.type === "text";
        pwdInput.type = showing ? "password" : "text";
        confirmInput.type = showing ? "password" : "text";
        toggleBtn.innerHTML = `<i class="bi ${showing ? "bi-eye" : "bi-eye-slash"}"></i>`;
      });
    }
  });
})(window.Portico);
