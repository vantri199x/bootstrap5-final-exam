window.Portico = window.Portico || {};

(function (ns) {
  ns.seedIfNeeded();
  const allowed = ns.auth.enforceRouteAccess();

  function getNavItemsForRole(role) {
    const base = [
      { href: "index.html", label: "Trang chủ", icon: "bi-house-door" },
      { href: "menu.html", label: "Thực đơn", icon: "bi-cup-hot" }
    ];
    if (role === "customer") {
      base.push(
        { href: "booking.html", label: "Đặt bàn", icon: "bi-calendar2-check" },
        { href: "my-orders.html", label: "Đơn của tôi", icon: "bi-receipt" }
      );
    } else if (role === "staff") {
      base.push({ href: "staff.html", label: "Quầy Nhân Viên", icon: "bi-shop" });
    } else if (role === "admin") {
      base.push(
        { href: "booking.html", label: "Đặt bàn", icon: "bi-calendar2-check" },
        { href: "my-orders.html", label: "Đơn cá nhân", icon: "bi-receipt" },
        { href: "staff.html", label: "Quầy POS", icon: "bi-shop" },
        { href: "admin.html", label: "Quản trị", icon: "bi-bar-chart-line" }
      );
    }
    return base;
  }

  function canUseCustomerCart(role) {
    return role === "guest" || role === "customer" || role === "admin";
  }

  function renderNavbar() {
    const host = document.getElementById("appNavbar");
    if (!host) {
      return;
    }
    const user = ns.auth.getCurrentUser();
    const role = user ? user.role : "guest";
    const currentPage = ns.auth.getCurrentPageName();
    const navItems = getNavItemsForRole(role);
    const esc = ns.storage.escapeHtml;

    const linksHtml = navItems
      .map(function (item) {
        const activeClass = currentPage === item.href ? "active" : "";
        return `
          <li class="nav-item">
            <a class="nav-link text-nowrap ${activeClass}" href="${item.href}">
              <i class="bi ${item.icon} me-1"></i>${esc(item.label)}
            </a>
          </li>
        `;
      })
      .join("");

    const cartBtnHtml = canUseCustomerCart(role)
      ? `
        <button
          type="button"
          class="btn btn-sm btn-outline-primary position-relative rounded-pill px-3 py-2 text-nowrap"
          data-bs-toggle="offcanvas"
          data-bs-target="#quickCartOffcanvas"
          aria-controls="quickCartOffcanvas"
        >
          <i class="bi bi-bag-heart me-1"></i>Giỏ món
          <span id="navCartBadge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-terracotta">
            0
          </span>
        </button>
      `
      : "";

    const authSectionHtml = user
      ? `
        <div class="dropdown">
          <button
            class="btn btn-sm btn-primary rounded-pill dropdown-toggle px-3 py-2 d-flex align-items-center gap-2 text-nowrap"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <i class="bi bi-person-circle"></i>
            <span class="text-truncate" style="max-width: 130px;">${esc(user.fullName)}</span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
            <li class="px-3 py-2 border-bottom">
              <div class="fw-semibold text-cobalt">${esc(user.fullName)}</div>
              <div class="small text-muted">@${esc(user.username)} • ${esc(ns.auth.getRoleLabel(user.role))}</div>
            </li>
            ${
              role === "customer" || role === "admin"
                ? `
                  <li><a class="dropdown-item py-2" href="cart.html"><i class="bi bi-cart3 me-2 text-cobalt"></i>Giỏ hàng & Gọi món</a></li>
                  <li><a class="dropdown-item py-2" href="my-orders.html"><i class="bi bi-clock-history me-2 text-cobalt"></i>Đơn & Lịch đặt bàn</a></li>
                `
                : ""
            }
            ${
              role === "staff" || role === "admin"
                ? `<li><a class="dropdown-item py-2" href="staff.html"><i class="bi bi-grid-1x2 me-2 text-terracotta"></i>Sơ đồ bàn & POS</a></li>`
                : ""
            }
            ${
              role === "admin"
                ? `<li><a class="dropdown-item py-2" href="admin.html"><i class="bi bi-speedometer2 me-2 text-olive"></i>Bảng điều khiển Admin</a></li>`
                : ""
            }
            <li><hr class="dropdown-divider"></li>
            <li>
              <button type="button" class="dropdown-item py-2 text-danger fw-medium" id="btnLogoutAction">
                <i class="bi bi-box-arrow-right me-2"></i>Đăng xuất
              </button>
            </li>
          </ul>
        </div>
      `
      : `
        <a href="login.html" class="btn btn-outline-primary rounded-pill px-3">Đăng nhập</a>
        <a href="register.html" class="btn btn-terracotta rounded-pill px-3">Đăng ký</a>
      `;

    host.classList.add("sticky-top", "no-print");
    host.innerHTML = `
      <div class="majolica-band no-print"></div>
      <nav class="navbar navbar-expand-xl portico-navbar py-2 no-print">
        <div class="container-xxl px-3 px-lg-4">
          <a class="navbar-brand d-flex align-items-center gap-2 me-2" href="index.html">
            <img src="assets/logo-arch.svg" alt="Caffè Portico" width="42" height="42">
            <div>
              <span class="brand-wordmark text-cobalt d-block lh-1">Caffè Portico</span>
              <small class="brand-submark d-block mt-1">Ars Classica · Caffè</small>
            </div>
          </a>
          <button
            class="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavCollapse"
            aria-controls="mainNavCollapse"
            aria-expanded="false"
            aria-label="Mở menu điều hướng"
          >
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNavCollapse">
            <ul class="navbar-nav mx-auto mb-2 mb-xl-0 gap-xl-1">
              ${linksHtml}
            </ul>
            <div class="d-flex flex-wrap flex-xl-nowrap align-items-center gap-2 mt-2 mt-xl-0">
              ${cartBtnHtml}
              ${authSectionHtml}
            </div>
          </div>
        </div>
      </nav>
    `;

    const logoutBtn = document.getElementById("btnLogoutAction");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        ns.auth.logout();
      });
    }

    function syncNavbarScrollState() {
      host.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    syncNavbarScrollState();
    window.addEventListener("scroll", syncNavbarScrollState, { passive: true });
  }

  function renderQuickCartOffcanvas() {
    if (document.getElementById("quickCartOffcanvas")) {
      return;
    }
    const wrapper = document.createElement("div");
    wrapper.className = "offcanvas offcanvas-end no-print";
    wrapper.tabIndex = -1;
    wrapper.id = "quickCartOffcanvas";
    wrapper.setAttribute("aria-labelledby", "quickCartOffcanvasLabel");
    wrapper.innerHTML = `
      <div class="offcanvas-header bg-plaster border-bottom">
        <h5 class="offcanvas-title font-serif text-cobalt fw-bold" id="quickCartOffcanvasLabel">
          <i class="bi bi-bag-heart me-2 text-terracotta"></i>Giỏ Món Của Bạn
        </h5>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Đóng"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column">
        <div id="quickCartItemsHost" class="flex-grow-1 overflow-auto pe-1"></div>
        <div class="border-top pt-3 mt-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="text-muted fw-medium">Tạm tính:</span>
            <span id="quickCartSubtotal" class="fs-5 num-text text-cobalt">0 ₫</span>
          </div>
          <div class="d-grid gap-2">
            <a id="quickCartCheckoutBtn" href="cart.html" class="btn btn-terracotta rounded-pill py-2 fw-semibold">
              Mở giỏ hàng &amp; đặt món
            </a>
            <a href="menu.html" class="btn btn-outline-primary rounded-pill py-2">
              Chọn thêm món khác
            </a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    wrapper.addEventListener("click", function (event) {
      const removeBtn = event.target.closest("[data-quick-remove]");
      if (removeBtn) {
        ns.storage.removeCartItem(removeBtn.getAttribute("data-quick-remove"));
      }
    });
  }

  function updateQuickCartUI() {
    const badge = document.getElementById("navCartBadge");
    const count = ns.storage.getCartCount();
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle("d-none", count === 0);
    }

    const itemsHost = document.getElementById("quickCartItemsHost");
    const subtotalEl = document.getElementById("quickCartSubtotal");
    const checkoutBtn = document.getElementById("quickCartCheckoutBtn");
    if (!itemsHost || !subtotalEl) {
      return;
    }

    const items = ns.storage.getCartDetailed();
    const esc = ns.storage.escapeHtml;
    subtotalEl.textContent = ns.storage.formatCurrency(ns.storage.getCartSubtotal());

    const user = ns.auth.getCurrentUser();
    if (checkoutBtn) {
      checkoutBtn.href = user ? "cart.html" : "login.html?redirect=cart.html";
      checkoutBtn.textContent = user ? "Xem giỏ hàng & Gọi món" : "Đăng nhập để đặt món";
    }

    if (!items.length) {
      itemsHost.innerHTML = `
        <div class="text-center py-5 text-muted">
          <i class="bi bi-cup-straw display-5 d-block mb-3 text-terracotta opacity-75"></i>
          <p class="mb-1 fw-medium">Chưa có món nào trong giỏ</p>
          <small>Bạn ghé mục Thực đơn chọn ly nước hoặc bánh ngọt nhé.</small>
        </div>
      `;
      return;
    }

    itemsHost.innerHTML = items
      .map(function (item) {
        return `
          <div class="d-flex align-items-start justify-content-between gap-2 py-2 border-bottom">
            <div>
              <div class="fw-semibold">${esc(item.productName)}</div>
              <div class="small text-muted num-text fw-normal">${item.quantity} × ${ns.storage.formatCurrency(item.unitPrice)}</div>
              ${item.note ? `<div class="small text-terracotta fst-italic">Ghi chú: ${esc(item.note)}</div>` : ""}
            </div>
            <div class="text-end">
              <div class="num-text text-cobalt small mb-1">${ns.storage.formatCurrency(item.lineTotal)}</div>
              <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" data-quick-remove="${esc(item.itemKey)}" title="Bỏ món này">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderFooter() {
    const host = document.getElementById("appFooter");
    if (!host) {
      return;
    }
    host.innerHTML = `
      <div class="greek-meander-band mt-5 no-print"></div>
      <footer class="portico-footer pt-5 pb-4 no-print">
        <div class="container">
          <div class="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
            <div class="col-lg-4">
              <div class="d-flex align-items-center gap-2 mb-3">
                <img src="assets/logo-arch.svg" alt="Caffè Portico" width="42" height="42">
                <div>
                  <span class="brand-wordmark text-white d-block lh-1">Caffè Portico</span>
                  <small class="text-warning" style="font-family: var(--font-greco-display); letter-spacing: 0.16em; font-size: 0.68rem;">PORTICUS · ARABICA · ARTISAN</small>
                </div>
              </div>
              <p class="small text-light text-opacity-75 mb-3">
                Quán cà phê nhỏ với hàng hiên vòm đá thoáng gió, phục vụ cà phê rang mới mỗi tuần, trà trái cây tươi và các món bánh Âu nướng sáng.
              </p>
              <div class="d-flex gap-2 small">
                <span class="badge rounded-pill bg-cobalt px-3 py-2 fw-medium">Cà phê rang mộc</span>
                <span class="badge rounded-pill bg-terracotta px-3 py-2 fw-medium">Bánh nướng mỗi sáng</span>
              </div>
            </div>
            <div class="col-sm-6 col-lg-4">
              <h5 class="font-serif text-white mb-3">Giờ mở cửa &amp; Địa chỉ</h5>
              <ul class="list-unstyled small text-light text-opacity-75 d-grid gap-2 mb-0">
                <li><i class="bi bi-geo-alt text-warning me-2"></i>28 Hải Âu, Quận 1, TP. Hồ Chí Minh</li>
                <li><i class="bi bi-clock text-warning me-2"></i>Thứ Hai – Thứ Sáu: 07:00 – 22:00</li>
                <li><i class="bi bi-clock-fill text-warning me-2"></i>Thứ Bảy – Chủ Nhật: 07:00 – 23:00</li>
                <li><i class="bi bi-telephone text-warning me-2"></i>Điện thoại quán: 028 3888 6868</li>
              </ul>
            </div>
            <div class="col-sm-6 col-lg-4">
              <h5 class="font-serif text-white mb-3">Lối tắt</h5>
              <div class="row g-2 small">
                <div class="col-6"><a href="index.html" class="text-light text-opacity-75 text-decoration-none">Trang chủ</a></div>
                <div class="col-6"><a href="menu.html" class="text-light text-opacity-75 text-decoration-none">Thực đơn</a></div>
                <div class="col-6"><a href="booking.html" class="text-light text-opacity-75 text-decoration-none">Đặt bàn trước</a></div>
                <div class="col-6"><a href="cart.html" class="text-light text-opacity-75 text-decoration-none">Giỏ món</a></div>
                <div class="col-6"><a href="login.html" class="text-light text-opacity-75 text-decoration-none">Đăng nhập</a></div>
                <div class="col-6"><a href="register.html" class="text-light text-opacity-75 text-decoration-none">Đăng ký tài khoản</a></div>
              </div>
            </div>
          </div>
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 small text-light text-opacity-50">
            <span>© 2026 Caffè Portico • 28 Hải Âu, Quận 1, TP.HCM</span>
            <span>Mở cửa mỗi ngày từ 07:00 sáng</span>
          </div>
        </div>
      </footer>
    `;
  }

  function ensureToastContainer() {
    let container = document.getElementById("porticoToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "porticoToastContainer";
      container.className = "toast-container position-fixed bottom-0 end-0 p-3 no-print";
      container.style.zIndex = "1095";
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, variant) {
    const container = ensureToastContainer();
    const tone = variant || "primary";
    const bgMap = {
      primary: "text-bg-primary",
      success: "text-bg-success",
      warning: "text-bg-warning",
      danger: "text-bg-danger",
      secondary: "text-bg-secondary"
    };
    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center border-0 shadow ${bgMap[tone] || "text-bg-primary"}`;
    toastEl.setAttribute("role", "alert");
    toastEl.setAttribute("aria-live", "assertive");
    toastEl.setAttribute("aria-atomic", "true");
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body fw-medium">${ns.storage.escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Đóng"></button>
      </div>
    `;
    container.appendChild(toastEl);
    if (window.bootstrap && window.bootstrap.Toast) {
      const instance = new window.bootstrap.Toast(toastEl, { delay: 3400 });
      toastEl.addEventListener("hidden.bs.toast", function () {
        toastEl.remove();
      });
      instance.show();
    }
  }

  function confirmDialog(options) {
    return new Promise(function (resolve) {
      let modalEl = document.getElementById("porticoConfirmModal");
      if (!modalEl) {
        modalEl = document.createElement("div");
        modalEl.className = "modal fade no-print";
        modalEl.id = "porticoConfirmModal";
        modalEl.tabIndex = -1;
        modalEl.innerHTML = `
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow">
              <div class="modal-header bg-plaster">
                <h5 class="modal-title font-serif text-cobalt fw-bold" id="porticoConfirmTitle"></h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
              </div>
              <div class="modal-body" id="porticoConfirmBody"></div>
              <div class="modal-footer border-0">
                <button type="button" class="btn btn-outline-secondary rounded-pill px-3" data-bs-dismiss="modal">Đóng lại</button>
                <button type="button" class="btn rounded-pill px-4" id="porticoConfirmAcceptBtn"></button>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(modalEl);
      }

      const titleEl = document.getElementById("porticoConfirmTitle");
      const bodyEl = document.getElementById("porticoConfirmBody");
      const acceptBtn = document.getElementById("porticoConfirmAcceptBtn");

      titleEl.textContent = options.title || "Xác nhận thao tác";
      bodyEl.textContent = options.message || "Bạn có chắc chắn muốn thực hiện thao tác này?";
      acceptBtn.textContent = options.confirmText || "Xác nhận";
      acceptBtn.className = `btn rounded-pill px-4 ${options.confirmClass || "btn-danger"}`;

      const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      let settled = false;

      function onAccept() {
        settled = true;
        cleanup();
        modal.hide();
        resolve(true);
      }

      function onHidden() {
        cleanup();
        if (!settled) {
          resolve(false);
        }
      }

      function cleanup() {
        acceptBtn.removeEventListener("click", onAccept);
        modalEl.removeEventListener("hidden.bs.modal", onHidden);
      }

      acceptBtn.addEventListener("click", onAccept);
      modalEl.addEventListener("hidden.bs.modal", onHidden);
      modal.show();
    });
  }

  function applyImageFallbacks(root) {
    const scope = root || document;
    const images = scope.querySelectorAll("img[data-fallback]");
    images.forEach(function (img) {
      if (img.dataset.fallbackBound === "1") {
        return;
      }
      img.dataset.fallbackBound = "1";
      const type = img.getAttribute("data-fallback");
      const fallbackSrc = type === "space" ? "assets/placeholder-space.svg" : "assets/placeholder-dish.svg";
      img.addEventListener("error", function () {
        if (img.getAttribute("src") !== fallbackSrc) {
          img.setAttribute("src", fallbackSrc);
        }
      });
      if (img.complete && img.naturalWidth === 0) {
        img.setAttribute("src", fallbackSrc);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!allowed) {
      return;
    }
    renderNavbar();
    renderQuickCartOffcanvas();
    updateQuickCartUI();
    renderFooter();
    applyImageFallbacks(document);

    window.addEventListener("portico:cart-updated", function () {
      updateQuickCartUI();
    });

    const flash = ns.auth.consumeFlashMessage();
    if (flash && flash.message) {
      showToast(flash.message, flash.variant);
    }
  });

  const PAYMENT_ACCOUNT = {
    qrImage: "assets/qr-payment.jpg",
    qrInvoiceImage: "assets/qr-invoice.png",
    bankName: "Techcombank",
    accountNumber: "1907 7307 6910 12",
    accountHolder: "VU DUC VIET"
  };

  function openPaymentQrModal(amount, memoText) {
    let modalEl = document.getElementById("porticoQrModal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "modal fade no-print";
      modalEl.id = "porticoQrModal";
      modalEl.tabIndex = -1;
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow rounded-4 overflow-hidden">
            <div class="modal-header bg-plaster">
              <h5 class="modal-title font-serif text-cobalt fw-bold">
                <i class="bi bi-qr-code-scan me-2 text-terracotta"></i>Mã QR Chuyển Khoản
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
            </div>
            <div class="modal-body p-4 text-center">
              <img
                src="${PAYMENT_ACCOUNT.qrImage}"
                alt="QR thanh toán Techcombank VU DUC VIET"
                class="img-fluid rounded-4 border shadow-sm mb-3"
                style="max-width: 240px;"
                data-fallback="space"
              >
              <div class="p-3 rounded-3 bg-plaster small text-start d-grid gap-2">
                <div class="d-flex justify-content-between">
                  <span class="text-muted">Ngân hàng:</span>
                  <strong>${PAYMENT_ACCOUNT.bankName}</strong>
                </div>
                <div class="d-flex justify-content-between">
                  <span class="text-muted">Số tài khoản:</span>
                  <strong class="num-text">${PAYMENT_ACCOUNT.accountNumber}</strong>
                </div>
                <div class="d-flex justify-content-between">
                  <span class="text-muted">Chủ tài khoản:</span>
                  <strong>${PAYMENT_ACCOUNT.accountHolder}</strong>
                </div>
                <div class="d-flex justify-content-between pt-2 border-top" id="qrModalAmountRow">
                  <span class="text-muted">Số tiền tạm tính:</span>
                  <strong class="num-text text-terracotta" id="qrModalAmountVal"></strong>
                </div>
                <div class="d-flex justify-content-between" id="qrModalMemoRow">
                  <span class="text-muted">Nội dung CK:</span>
                  <strong class="num-text text-cobalt" id="qrModalMemoVal"></strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);
    }

    const amtRow = document.getElementById("qrModalAmountRow");
    const amtVal = document.getElementById("qrModalAmountVal");
    const memoRow = document.getElementById("qrModalMemoRow");
    const memoVal = document.getElementById("qrModalMemoVal");

    if (Number(amount) > 0) {
      amtRow.classList.remove("d-none");
      amtVal.textContent = ns.storage.formatCurrency(amount);
    } else {
      amtRow.classList.add("d-none");
    }

    if (memoText) {
      memoRow.classList.remove("d-none");
      memoVal.textContent = memoText;
    } else {
      memoRow.classList.add("d-none");
    }

    applyImageFallbacks(modalEl);
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function buildReceiptInnerHtml(invoice) {
    const esc = ns.storage.escapeHtml;
    const fmt = ns.storage.formatCurrency;
    const methodLabel = invoice.paymentMethod === "transfer" ? "Chuyển khoản" : "Tiền mặt";
    const orderTypeLabel = invoice.orderType === "dine-in"
      ? `Dùng tại quán (${esc(invoice.tableName || "Tại bàn")})`
      : "Mang đi";

    const rowsHtml = (invoice.items || [])
      .map(function (item) {
        return `
          <tr>
            <td class="py-1 pe-2">
              <div class="fw-semibold">${esc(item.productName)}</div>
              ${item.note ? `<div class="small text-muted fst-italic">Ghi chú: ${esc(item.note)}</div>` : ""}
              <div class="small text-muted num-text">${item.quantity} × ${fmt(item.unitPrice)}</div>
            </td>
            <td class="py-1 text-end align-top num-text text-nowrap">${fmt(item.lineTotal)}</td>
          </tr>
        `;
      })
      .join("");

    return `
      <div class="text-center mb-2">
        <div class="font-serif fw-bold fs-5 text-cobalt">CAFFÈ PORTICO</div>
        <div class="small text-muted">28 Hải Âu, Quận 1, TP. Hồ Chí Minh</div>
        <div class="small text-muted num-text">ĐT: 028 3888 6868</div>
      </div>
      <div class="receipt-divider"></div>
      <div class="text-center fw-bold mb-2">HÓA ĐƠN THANH TOÁN</div>
      <div class="small d-grid gap-1 mb-2">
        <div class="d-flex justify-content-between"><span>Mã HĐ:</span><strong class="num-text">${esc(invoice.id)}</strong></div>
        <div class="d-flex justify-content-between"><span>Mã đơn:</span><span class="num-text">${esc(invoice.orderId)}</span></div>
        <div class="d-flex justify-content-between"><span>Ngày giờ:</span><span class="num-text">${ns.storage.formatDateTimeVN(invoice.paidAt)}</span></div>
        <div class="d-flex justify-content-between"><span>Hình thức:</span><span>${orderTypeLabel}</span></div>
        <div class="d-flex justify-content-between"><span>Khách hàng:</span><span>${esc(invoice.customerName || "Khách lẻ")}</span></div>
        <div class="d-flex justify-content-between"><span>Thu ngân:</span><span>${esc(invoice.staffName || "Nhân viên")}</span></div>
      </div>
      <div class="receipt-divider"></div>
      <table class="w-100 small mb-2">
        <thead>
          <tr class="border-bottom">
            <th class="pb-1 text-start">Món</th>
            <th class="pb-1 text-end">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
      <div class="receipt-divider"></div>
      <div class="small d-grid gap-1">
        <div class="d-flex justify-content-between"><span>Tạm tính:</span><span class="num-text">${fmt(invoice.subtotal)}</span></div>
        <div class="d-flex justify-content-between"><span>Giảm giá:</span><span class="num-text">- ${fmt(invoice.discountAmount || 0)}</span></div>
        <div class="d-flex justify-content-between"><span>VAT (${Number(invoice.vatRate) || 0}%):</span><span class="num-text">${fmt(invoice.vatAmount || 0)}</span></div>
        <div class="d-flex justify-content-between fs-6 fw-bold text-cobalt pt-1 border-top">
          <span>TỔNG CỘNG:</span>
          <span class="num-text">${fmt(invoice.totalAmount)}</span>
        </div>
        <div class="d-flex justify-content-between pt-1"><span>Thanh toán:</span><span>${methodLabel}</span></div>
        ${
          invoice.paymentMethod === "cash"
            ? `
              <div class="d-flex justify-content-between"><span>Khách đưa:</span><span class="num-text">${fmt(invoice.cashReceived)}</span></div>
              <div class="d-flex justify-content-between"><span>Tiền thừa:</span><span class="num-text">${fmt(invoice.changeAmount)}</span></div>
            `
            : `
              <div class="text-center pt-2 mt-1 border-top">
                <img src="${PAYMENT_ACCOUNT.qrInvoiceImage}" alt="QR thanh toán Techcombank" class="qr-receipt-card-img mb-1" data-fallback="space">
                <div class="small text-muted">${PAYMENT_ACCOUNT.bankName} • <span class="num-text">${PAYMENT_ACCOUNT.accountNumber}</span></div>
                <div class="small fw-semibold">${PAYMENT_ACCOUNT.accountHolder}</div>
              </div>
            `
        }
      </div>
      <div class="receipt-divider"></div>
      <div class="text-center small text-muted mt-2">
        Cảm ơn bạn đã ghé Caffè Portico!<br>Hẹn gặp lại bạn lần sau.
      </div>
    `;
  }

  function ensurePrintReceiptArea() {
    let area = document.getElementById("printReceiptArea");
    if (!area) {
      area = document.createElement("div");
      area.id = "printReceiptArea";
      document.body.appendChild(area);
    }
    return area;
  }

  function printInvoice(invoice) {
    if (!invoice) {
      return;
    }
    const area = ensurePrintReceiptArea();
    area.innerHTML = buildReceiptInnerHtml(invoice);
    window.print();
  }

  function openInvoiceModal(invoice) {
    if (!invoice) {
      return;
    }
    let modalEl = document.getElementById("porticoInvoiceModal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "modal fade no-print";
      modalEl.id = "porticoInvoiceModal";
      modalEl.tabIndex = -1;
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header bg-plaster">
              <h5 class="modal-title font-serif text-cobalt fw-bold">
                <i class="bi bi-receipt-cutoff me-2 text-terracotta"></i>Chi tiết hóa đơn
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
            </div>
            <div class="modal-body">
              <div class="receipt-preview-box" id="porticoInvoicePreviewBody"></div>
            </div>
            <div class="modal-footer border-0">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-3" data-bs-dismiss="modal">Đóng</button>
              <button type="button" class="btn btn-primary rounded-pill px-4" id="porticoPrintInvoiceBtn">
                <i class="bi bi-printer me-2"></i>In hóa đơn
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);
    }

    const bodyHost = document.getElementById("porticoInvoicePreviewBody");
    const printBtn = document.getElementById("porticoPrintInvoiceBtn");
    bodyHost.innerHTML = buildReceiptInnerHtml(invoice);
    applyImageFallbacks(bodyHost);
    printBtn.onclick = function () {
      printInvoice(invoice);
    };

    const instance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    instance.show();
  }

  function buildPaginationHtml(currentPage, totalPages, attrName, hideWhenSingle) {
    if (totalPages < 1 || (hideWhenSingle && totalPages <= 1)) {
      return "";
    }
    const safeTotal = Math.max(1, totalPages);
    const safeCurrent = Math.min(safeTotal, Math.max(1, currentPage));
    const prevDisabled = safeCurrent <= 1;
    const nextDisabled = safeCurrent >= safeTotal;
    let html = `
      <li class="page-item ${prevDisabled ? "disabled" : ""}">
        <button class="page-link text-nowrap" type="button" ${attrName}="${safeCurrent - 1}" ${prevDisabled ? "disabled" : ""}>
          <i class="bi bi-chevron-left" style="font-size: 0.75rem;"></i><span>Trước</span>
        </button>
      </li>
    `;
    for (let p = 1; p <= safeTotal; p += 1) {
      html += `
        <li class="page-item ${safeCurrent === p ? "active" : ""}">
          <button class="page-link num-text" type="button" ${attrName}="${p}">${p}</button>
        </li>
      `;
    }
    html += `
      <li class="page-item ${nextDisabled ? "disabled" : ""}">
        <button class="page-link text-nowrap" type="button" ${attrName}="${safeCurrent + 1}" ${nextDisabled ? "disabled" : ""}>
          <span>Sau</span><i class="bi bi-chevron-right" style="font-size: 0.75rem;"></i>
        </button>
      </li>
    `;
    return html;
  }

  function paginateSlice(items, page, pageSize) {
    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const currentPage = Math.min(totalPages, Math.max(1, parseInt(page, 10) || 1));
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(totalItems, startIndex + pageSize);
    return {
      pageItems: items.slice(startIndex, endIndex),
      currentPage: currentPage,
      totalPages: totalPages,
      totalItems: totalItems,
      fromItem: totalItems === 0 ? 0 : startIndex + 1,
      toItem: endIndex
    };
  }

  function renderStarsHtml(rating) {
    const score = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    let html = "";
    for (let i = 1; i <= 5; i += 1) {
      html += `<i class="bi ${i <= score ? "bi-star-fill text-warning" : "bi-star text-muted opacity-50"}"></i>`;
    }
    return `<span class="d-inline-flex align-items-center gap-1">${html}</span>`;
  }

  function flashButtonSuccess(btn, label) {
    if (!btn || btn.dataset.flashing === "1") {
      return;
    }
    const originalHtml = btn.innerHTML;
    btn.dataset.flashing = "1";
    btn.classList.add("btn-added-feedback");
    btn.innerHTML = `<i class="bi bi-check2 me-1"></i>${ns.storage.escapeHtml(label || "Đã chọn")}`;
    setTimeout(function () {
      btn.classList.remove("btn-added-feedback");
      btn.innerHTML = originalHtml;
      btn.dataset.flashing = "0";
    }, 850);
  }

  function openOrderFeedbackModal(order, onSubmitted) {
    if (!order) return;
    const user = ns.auth.getCurrentUser();
    let modalEl = document.getElementById("porticoOrderFeedbackModal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.className = "modal fade no-print";
      modalEl.id = "porticoOrderFeedbackModal";
      modalEl.tabIndex = -1;
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow rounded-4 overflow-hidden">
            <div class="modal-header bg-plaster">
              <h5 class="modal-title font-serif text-cobalt fw-bold">
                <i class="bi bi-chat-heart me-2 text-terracotta"></i>Gửi đánh giá đơn hàng
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
            </div>
            <form id="modalOrderFeedbackForm" novalidate>
              <div class="modal-body p-4">
                <div class="small text-muted mb-3" id="modalFbOrderInfo"></div>
                <div class="mb-3">
                  <label class="form-label small fw-semibold d-block mb-1">Mức độ hài lòng của bạn</label>
                  <div class="star-rating-picker" id="modalStarPicker">
                    <button type="button" class="star-pick-btn active" data-star-val="1"><i class="bi bi-star-fill"></i></button>
                    <button type="button" class="star-pick-btn active" data-star-val="2"><i class="bi bi-star-fill"></i></button>
                    <button type="button" class="star-pick-btn active" data-star-val="3"><i class="bi bi-star-fill"></i></button>
                    <button type="button" class="star-pick-btn active" data-star-val="4"><i class="bi bi-star-fill"></i></button>
                    <button type="button" class="star-pick-btn active" data-star-val="5"><i class="bi bi-star-fill"></i></button>
                  </div>
                  <input type="hidden" id="modalFbRating" value="5">
                </div>
                <div class="mb-3">
                  <label for="modalFbTopic" class="form-label small fw-semibold">Chủ đề đánh giá</label>
                  <select id="modalFbTopic" class="form-select form-select-sm">
                    <option value="Đồ uống">Hương vị đồ uống &amp; bánh</option>
                    <option value="Phục vụ">Thái độ phục vụ</option>
                    <option value="Không gian">Không gian &amp; chỗ ngồi</option>
                    <option value="Góp ý">Góp ý cải thiện</option>
                  </select>
                </div>
                <div>
                  <label for="modalFbContent" class="form-label small fw-semibold">Cảm nhận của bạn <span class="text-danger">*</span></label>
                  <textarea id="modalFbContent" class="form-control" rows="3" maxlength="320" placeholder="Chia sẻ trải nghiệm của bạn về món nước hoặc buổi ghé quán..." required></textarea>
                  <div class="invalid-feedback">Vui lòng nhập ít nhất 6 ký tự chia sẻ.</div>
                </div>
              </div>
              <div class="modal-footer bg-light border-top">
                <button type="button" class="btn btn-outline-secondary rounded-pill px-3" data-bs-dismiss="modal">Đóng</button>
                <button type="submit" class="btn btn-terracotta rounded-pill px-4 fw-semibold">
                  <i class="bi bi-send-check me-1"></i>Gửi phản hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);

      const picker = modalEl.querySelector("#modalStarPicker");
      const ratingInput = modalEl.querySelector("#modalFbRating");
      picker.addEventListener("click", function (ev) {
        const btn = ev.target.closest("[data-star-val]");
        if (!btn) return;
        const val = parseInt(btn.getAttribute("data-star-val"), 10) || 5;
        ratingInput.value = String(val);
        picker.querySelectorAll("[data-star-val]").forEach(function (b) {
          const s = parseInt(b.getAttribute("data-star-val"), 10);
          b.classList.toggle("active", s <= val);
        });
      });
    }

    const infoEl = modalEl.querySelector("#modalFbOrderInfo");
    const contentEl = modalEl.querySelector("#modalFbContent");
    const ratingInput = modalEl.querySelector("#modalFbRating");
    const formEl = modalEl.querySelector("#modalOrderFeedbackForm");

    infoEl.textContent = `Đơn ${order.id} • ${order.orderType === "dine-in" ? order.tableName : "Mang đi"} (${ns.storage.formatCurrency(order.subtotal)})`;
    contentEl.value = "";
    contentEl.classList.remove("is-invalid");
    ratingInput.value = "5";
    modalEl.querySelectorAll("[data-star-val]").forEach(function (b) { b.classList.add("active"); });

    formEl.onsubmit = function (ev) {
      ev.preventDefault();
      const res = ns.storage.addFeedback({
        userId: user ? user.userId : "",
        orderId: order.id,
        senderName: user ? user.fullName : (order.customerName || "Khách hàng"),
        phone: user ? user.phone : "",
        topic: modalEl.querySelector("#modalFbTopic").value,
        rating: ratingInput.value,
        content: contentEl.value
      });
      if (!res.ok) {
        contentEl.classList.add("is-invalid");
        showToast(res.message, "warning");
        return;
      }
      window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      showToast("Cảm ơn bạn đã gửi đánh giá cho quán!", "success");
      if (typeof onSubmitted === "function") {
        onSubmitted(res.feedback);
      }
    };

    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  ns.PAYMENT_ACCOUNT = PAYMENT_ACCOUNT;
  ns.ui = {
    showToast: showToast,
    confirmDialog: confirmDialog,
    applyImageFallbacks: applyImageFallbacks,
    updateQuickCartUI: updateQuickCartUI,
    buildReceiptInnerHtml: buildReceiptInnerHtml,
    openInvoiceModal: openInvoiceModal,
    printInvoice: printInvoice,
    openPaymentQrModal: openPaymentQrModal,
    buildPaginationHtml: buildPaginationHtml,
    paginateSlice: paginateSlice,
    renderStarsHtml: renderStarsHtml,
    flashButtonSuccess: flashButtonSuccess,
    openOrderFeedbackModal: openOrderFeedbackModal
  };
})(window.Portico);
