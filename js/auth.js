window.Portico = window.Portico || {};

(function (ns) {
  const ROLE_LABELS = {
    admin: "Quản trị viên",
    staff: "Nhân viên",
    customer: "Khách hàng"
  };

  const ROUTE_PERMISSIONS = {
    "index.html": ["guest", "customer", "staff", "admin"],
    "menu.html": ["guest", "customer", "staff", "admin"],
    "login.html": ["guest"],
    "register.html": ["guest"],
    "booking.html": ["customer", "admin"],
    "cart.html": ["customer", "admin"],
    "my-orders.html": ["customer", "admin"],
    "staff.html": ["staff", "admin"],
    "admin.html": ["admin"]
  };

  function getCurrentUser() {
    return ns.storage.getSession(ns.KEYS.SESSION, null);
  }

  function getRoleLabel(role) {
    return ROLE_LABELS[role] || "Khách vãng lai";
  }

  function getDefaultHomeByRole(role) {
    if (role === "admin") {
      return "admin.html";
    }
    if (role === "staff") {
      return "staff.html";
    }
    return "index.html";
  }

  function setFlashMessage(message, variant) {
    ns.storage.setSession(ns.KEYS.FLASH, {
      message: message,
      variant: variant || "primary"
    });
  }

  function consumeFlashMessage() {
    const flash = ns.storage.getSession(ns.KEYS.FLASH, null);
    if (flash) {
      ns.storage.removeSession(ns.KEYS.FLASH);
    }
    return flash;
  }

  function getCurrentPageName() {
    const rawPath = window.location.pathname.replace(/\\/g, "/");
    const lastSegment = rawPath.split("/").pop() || "index.html";
    return lastSegment.toLowerCase();
  }

  function enforceRouteAccess() {
    const page = getCurrentPageName();
    const allowedRoles = ROUTE_PERMISSIONS[page];
    if (!allowedRoles) {
      return true;
    }
    const user = getCurrentUser();
    const currentRole = user && user.role ? user.role : "guest";
    if (allowedRoles.includes(currentRole)) {
      return true;
    }

    document.documentElement.style.visibility = "hidden";

    if (page === "login.html" || page === "register.html") {
      window.location.replace(getDefaultHomeByRole(currentRole));
      return false;
    }

    if (currentRole === "guest") {
      setFlashMessage("Vui lòng đăng nhập để sử dụng chức năng này.", "warning");
      window.location.replace(`login.html?redirect=${encodeURIComponent(page)}`);
      return false;
    }

    setFlashMessage("Tài khoản của bạn không có quyền truy cập trang vừa yêu cầu.", "danger");
    window.location.replace(getDefaultHomeByRole(currentRole));
    return false;
  }

  function validateRegistrationInput(payload) {
    const fullName = String(payload.fullName || "").trim();
    const username = String(payload.username || "").trim();
    const phone = String(payload.phone || "").trim();
    const email = String(payload.email || "").trim();
    const password = String(payload.password || "");
    const confirmPassword = String(payload.confirmPassword || "");
    const errors = {};

    if (fullName.length < 2) {
      errors.fullName = "Họ tên phải có ít nhất 2 ký tự.";
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      errors.username = "Tên đăng nhập gồm 3–24 ký tự chữ không dấu, số hoặc dấu gạch dưới.";
    } else {
      const duplicated = ns.storage.getUsers().some(function (u) {
        return u.username.toLowerCase() === username.toLowerCase();
      });
      if (duplicated) {
        errors.username = "Tên đăng nhập này đã tồn tại, vui lòng chọn tên khác.";
      }
    }
    if (!/^0\d{9,10}$/.test(phone)) {
      errors.phone = "Số điện thoại phải bắt đầu bằng số 0 và gồm 10–11 chữ số.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Địa chỉ email không đúng định dạng.";
    }
    if (password.length < 6) {
      errors.password = "Mật khẩu phải có tối thiểu 6 ký tự.";
    }
    if (!confirmPassword || confirmPassword !== password) {
      errors.confirmPassword = "Mật khẩu xác nhận không trùng khớp.";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors,
      cleaned: {
        fullName: fullName,
        username: username,
        phone: phone,
        email: email,
        password: password
      }
    };
  }

  function registerCustomer(payload) {
    const check = validateRegistrationInput(payload);
    if (!check.isValid) {
      return { ok: false, errors: check.errors };
    }
    const users = ns.storage.getUsers();
    const newUser = {
      id: ns.storage.generateId("USR"),
      fullName: check.cleaned.fullName,
      username: check.cleaned.username,
      phone: check.cleaned.phone,
      email: check.cleaned.email,
      password: check.cleaned.password,
      role: "customer",
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    ns.storage.saveUsers(users);
    return { ok: true, user: newUser };
  }

  function login(usernameInput, passwordInput) {
    const cleanUsername = String(usernameInput || "").trim().toLowerCase();
    const password = String(passwordInput || "");
    if (!cleanUsername || !password) {
      return { ok: false, message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu." };
    }
    const matched = ns.storage.getUsers().find(function (u) {
      return u.username.toLowerCase() === cleanUsername && u.password === password;
    });
    if (!matched) {
      return { ok: false, message: "Tên đăng nhập hoặc mật khẩu không chính xác." };
    }

    const sessionUser = {
      userId: matched.id,
      username: matched.username,
      fullName: matched.fullName,
      phone: matched.phone,
      email: matched.email,
      role: matched.role,
      loginAt: new Date().toISOString()
    };
    ns.storage.setSession(ns.KEYS.SESSION, sessionUser);
    if (matched.role === "customer" || matched.role === "admin") {
      ns.storage.mergeGuestCartToUser(matched.id);
    }
    return { ok: true, user: sessionUser };
  }

  function logout() {
    ns.storage.removeSession(ns.KEYS.SESSION);
    setFlashMessage("Bạn đã đăng xuất khỏi hệ thống.", "primary");
    window.location.href = "login.html";
  }

  function resolvePostLoginRedirect(user) {
    const params = new URLSearchParams(window.location.search);
    const requested = String(params.get("redirect") || "").toLowerCase();
    if (requested && ROUTE_PERMISSIONS[requested] && ROUTE_PERMISSIONS[requested].includes(user.role)) {
      return requested;
    }
    return getDefaultHomeByRole(user.role);
  }

  ns.auth = {
    getCurrentUser: getCurrentUser,
    getRoleLabel: getRoleLabel,
    getDefaultHomeByRole: getDefaultHomeByRole,
    getCurrentPageName: getCurrentPageName,
    enforceRouteAccess: enforceRouteAccess,
    validateRegistrationInput: validateRegistrationInput,
    registerCustomer: registerCustomer,
    login: login,
    logout: logout,
    setFlashMessage: setFlashMessage,
    consumeFlashMessage: consumeFlashMessage,
    resolvePostLoginRedirect: resolvePostLoginRedirect
  };
})(window.Portico);
