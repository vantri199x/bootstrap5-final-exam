(function (ns) {
  function prefillRegisteredUsername() {
    const params = new URLSearchParams(window.location.search);
    const registeredUser = params.get("username");
    const usernameInput = document.getElementById("loginUsername");
    if (registeredUser && usernameInput) {
      usernameInput.value = registeredUser;
    }
  }

  function bindPasswordToggle() {
    const toggleBtn = document.getElementById("toggleLoginPwdBtn");
    const passwordInput = document.getElementById("loginPassword");
    if (!toggleBtn || !passwordInput) {
      return;
    }
    toggleBtn.addEventListener("click", function () {
      const showing = passwordInput.type === "text";
      passwordInput.type = showing ? "password" : "text";
      toggleBtn.innerHTML = `<i class="bi ${showing ? "bi-eye" : "bi-eye-slash"}"></i>`;
    });
  }

  function bindDemoButtons() {
    const buttons = document.querySelectorAll("[data-demo-user]");
    const usernameInput = document.getElementById("loginUsername");
    const passwordInput = document.getElementById("loginPassword");
    const errorAlert = document.getElementById("loginErrorAlert");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (usernameInput && passwordInput) {
          usernameInput.value = btn.getAttribute("data-demo-user") || "";
          passwordInput.value = btn.getAttribute("data-demo-pass") || "";
          if (errorAlert) {
            errorAlert.classList.add("d-none");
          }
          ns.ui.showToast("Đã điền thông tin tài khoản mẫu. Nhấn Đăng nhập để tiếp tục.", "primary");
        }
      });
    });
  }

  function bindLoginSubmit() {
    const form = document.getElementById("loginForm");
    const usernameInput = document.getElementById("loginUsername");
    const passwordInput = document.getElementById("loginPassword");
    const errorAlert = document.getElementById("loginErrorAlert");
    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (errorAlert) {
        errorAlert.classList.add("d-none");
      }
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }

      const result = ns.auth.login(usernameInput.value, passwordInput.value);
      if (!result.ok) {
        if (errorAlert) {
          errorAlert.textContent = result.message;
          errorAlert.classList.remove("d-none");
        }
        return;
      }

      ns.auth.setFlashMessage(
        `Xin chào ${result.user.fullName} (${ns.auth.getRoleLabel(result.user.role)})!`,
        "success"
      );
      window.location.href = ns.auth.resolvePostLoginRedirect(result.user);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    prefillRegisteredUsername();
    bindPasswordToggle();
    bindDemoButtons();
    bindLoginSubmit();
  });
})(window.Portico);
