(function (ns) {
  const MY_PAGE_SIZE = 4;
  let orderFilter = "all";
  let orderSort = "date-desc";
  let orderPage = 1;
  let bookingSort = "created-desc";
  let bookingPage = 1;

  function buildOrderStepBar(status) {
    if (status === "cancelled") {
      return `<div class="small text-danger fw-medium"><i class="bi bi-x-octagon me-1"></i>Đơn này đã được hủy.</div>`;
    }
    const steps = [
      { key: "pending", roman: "I", label: "Chờ xác nhận" },
      { key: "preparing", roman: "II", label: "Đang pha chế" },
      { key: "served", roman: "III", label: "Đã phục vụ" },
      { key: "paid", roman: "IV", label: "Đã thanh toán" }
    ];
    const currentIndex = steps.findIndex(function (s) { return s.key === status; });
    return `
      <div class="d-flex flex-wrap gap-2 align-items-center small">
        ${steps
          .map(function (step, idx) {
            const reached = idx <= currentIndex;
            const cls = idx === currentIndex
              ? "badge rounded-pill bg-cobalt text-white px-3 py-2"
              : reached
              ? "badge rounded-pill bg-olive text-white px-3 py-2"
              : "badge rounded-pill bg-plaster text-muted border px-3 py-2";
            return `<span class="${cls} fw-medium text-nowrap"><span class="roman-numeral me-1">${step.roman}.</span>${step.label}</span>`;
          })
          .join('<i class="bi bi-chevron-right text-muted small d-none d-sm-inline"></i>')}
      </div>
    `;
  }

  function renderMyOrders() {
    const user = ns.auth.getCurrentUser();
    const listHost = document.getElementById("myOrdersListHost");
    const countBadge = document.getElementById("myOrdersCountBadge");
    if (!user || !listHost) {
      return;
    }

    const myOrders = ns.storage
      .getOrders()
      .filter(function (o) { return o.userId === user.userId; })
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });

    if (countBadge) {
      countBadge.textContent = String(myOrders.length);
    }

    const visible = myOrders.filter(function (o) {
      return orderFilter === "all" || o.status === orderFilter;
    });

    visible.sort(function (a, b) {
      if (orderSort === "date-asc") return new Date(a.createdAt) - new Date(b.createdAt);
      if (orderSort === "total-desc") return (Number(b.subtotal) || 0) - (Number(a.subtotal) || 0);
      if (orderSort === "total-asc") return (Number(a.subtotal) || 0) - (Number(b.subtotal) || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const pagHost = document.getElementById("myOrdersPagination");
    const infoEl = document.getElementById("myOrdersPageInfo");

    if (!visible.length) {
      listHost.innerHTML = `
        <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
          <i class="bi bi-receipt display-5 text-terracotta mb-2"></i>
          <h3 class="h5 font-serif fw-bold text-cobalt mb-1">Chưa có đơn gọi món nào ở mục này</h3>
          <p class="small text-muted mb-3">Khi bạn gửi giỏ món, trạng thái pha chế sẽ hiện ngay tại đây.</p>
          <div><a href="menu.html" class="btn btn-outline-primary rounded-pill px-4">Xem thực đơn</a></div>
        </div>
      `;
      if (infoEl) infoEl.textContent = "";
      if (pagHost) pagHost.innerHTML = "";
      return;
    }

    const sliced = ns.ui.paginateSlice(visible, orderPage, MY_PAGE_SIZE);
    orderPage = sliced.currentPage;
    if (infoEl) {
      infoEl.innerHTML = `Hiển thị <strong class="num-text text-cobalt">${sliced.fromItem}–${sliced.toItem}</strong> trên tổng <strong class="num-text text-cobalt">${sliced.totalItems}</strong> đơn`;
    }
    if (pagHost) {
      pagHost.innerHTML = ns.ui.buildPaginationHtml(sliced.currentPage, sliced.totalPages, "data-my-ord-page");
    }

    const esc = ns.storage.escapeHtml;
    const invoices = ns.storage.getInvoices();
    const feedbacks = ns.storage.getFeedbacks();

    listHost.innerHTML = sliced.pageItems
      .map(function (order) {
        const meta = ns.ORDER_STATUS_META[order.status] || { label: order.status, badge: "secondary" };
        const matchedInvoice = order.status === "paid"
          ? invoices.find(function (inv) { return inv.orderId === order.id; })
          : null;
        const existingFeedback = feedbacks.find(function (f) { return f.orderId === order.id; });
        const placeLabel = order.orderType === "dine-in"
          ? `<i class="bi bi-shop me-1 text-cobalt"></i>Dùng tại quán • <strong>${esc(order.tableName)}</strong>`
          : `<i class="bi bi-bag me-1 text-terracotta"></i>Mang đi`;

        const itemsRows = (order.items || [])
          .map(function (item) {
            return `
              <div class="d-flex justify-content-between align-items-start py-1 border-bottom border-light-subtle small">
                <div>
                  <span class="num-text fw-semibold text-cobalt">${item.quantity} ×</span>
                  <span class="fw-medium">${esc(item.productName)}</span>
                  ${item.note ? `<span class="text-terracotta fst-italic ms-1">(${esc(item.note)})</span>` : ""}
                </div>
                <span class="num-text text-muted">${ns.storage.formatCurrency(item.lineTotal)}</span>
              </div>
            `;
          })
          .join("");

        return `
          <div class="card border-0 shadow-sm rounded-4">
            <div class="card-body p-4">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                <div>
                  <div class="d-flex align-items-center gap-2">
                    <span class="fw-bold num-text text-cobalt fs-5">${esc(order.id)}</span>
                    <span class="badge rounded-pill bg-${meta.badge} fw-medium">${esc(meta.label)}</span>
                  </div>
                  <div class="small text-muted mt-1">
                    <span class="num-text">${ns.storage.formatDateTimeVN(order.createdAt)}</span> • ${placeLabel}
                  </div>
                </div>
                <div class="text-end">
                  <div class="small text-muted">Tạm tính đơn</div>
                  <div class="fs-5 stat-number text-terracotta">${ns.storage.formatCurrency(order.subtotal)}</div>
                </div>
              </div>

              <div class="mb-3">${buildOrderStepBar(order.status)}</div>

              <div class="bg-plaster rounded-3 p-3 mb-3">
                ${itemsRows}
                ${order.note ? `<div class="small text-muted mt-2"><i class="bi bi-chat-left-text me-1"></i>Lời dặn chung: ${esc(order.note)}</div>` : ""}
              </div>

              <div class="d-flex flex-wrap justify-content-end gap-2">
                ${
                  ["served", "paid"].includes(order.status)
                    ? existingFeedback
                      ? `<span class="badge bg-sand-subtle text-cobalt rounded-pill px-3 py-2 fw-medium d-inline-flex align-items-center gap-1"><i class="bi bi-star-fill text-warning"></i>Đã đánh giá ${existingFeedback.rating}/5</span>`
                      : `
                        <button type="button" class="btn btn-sm btn-outline-terracotta rounded-pill px-3 text-nowrap" data-rate-order="${esc(order.id)}">
                          <i class="bi bi-star me-1"></i>Gửi đánh giá
                        </button>
                      `
                    : ""
                }
                ${
                  ["pending", "preparing", "served"].includes(order.status)
                    ? `
                      <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3 text-nowrap" data-open-order-qr="${esc(order.id)}">
                        <i class="bi bi-qr-code-scan me-1"></i>Mã QR thanh toán
                      </button>
                    `
                    : ""
                }
                ${
                  matchedInvoice
                    ? `
                      <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3 text-nowrap" data-view-my-invoice="${esc(matchedInvoice.id)}">
                        <i class="bi bi-receipt-cutoff me-1"></i>Xem hóa đơn (${ns.storage.formatCurrency(matchedInvoice.totalAmount)})
                      </button>
                    `
                    : ""
                }
                ${
                  order.status === "pending"
                    ? `
                      <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3 text-nowrap" data-cancel-order="${esc(order.id)}">
                        <i class="bi bi-x-circle me-1"></i>Hủy đơn gọi món
                      </button>
                    `
                    : ""
                }
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderMyBookings() {
    const user = ns.auth.getCurrentUser();
    const listHost = document.getElementById("myBookingsListHost");
    const countBadge = document.getElementById("myBookingsCountBadge");
    if (!user || !listHost) {
      return;
    }

    const myBookings = ns.storage
      .getBookings()
      .filter(function (b) { return b.userId === user.userId; });

    myBookings.sort(function (a, b) {
      if (bookingSort === "created-asc") return new Date(a.createdAt) - new Date(b.createdAt);
      if (bookingSort === "slot-asc") {
        return ns.storage.parseDateAndTime(a.date, a.time) - ns.storage.parseDateAndTime(b.date, b.time);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    if (countBadge) {
      countBadge.textContent = String(myBookings.length);
    }

    const pagHost = document.getElementById("myBookingsPagination");
    const infoEl = document.getElementById("myBookingsPageInfo");

    if (!myBookings.length) {
      listHost.innerHTML = `
        <div class="col-12">
          <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
            <i class="bi bi-calendar2-heart display-5 text-terracotta mb-2"></i>
            <h3 class="h5 font-serif fw-bold text-cobalt mb-1">Bạn chưa có lịch đặt bàn nào</h3>
            <p class="small text-muted mb-3">Đặt trước góc hiên vòm hay sân thượng để quán giữ chỗ sẵn cho bạn nhé.</p>
            <div><a href="booking.html" class="btn btn-outline-primary rounded-pill px-4">Đặt bàn ngay</a></div>
          </div>
        </div>
      `;
      if (infoEl) infoEl.textContent = "";
      if (pagHost) pagHost.innerHTML = "";
      return;
    }

    const sliced = ns.ui.paginateSlice(myBookings, bookingPage, MY_PAGE_SIZE);
    bookingPage = sliced.currentPage;
    if (infoEl) {
      infoEl.innerHTML = `Hiển thị <strong class="num-text text-cobalt">${sliced.fromItem}–${sliced.toItem}</strong> trên tổng <strong class="num-text text-cobalt">${sliced.totalItems}</strong> lịch đặt bàn`;
    }
    if (pagHost) {
      pagHost.innerHTML = ns.ui.buildPaginationHtml(sliced.currentPage, sliced.totalPages, "data-my-bk-page");
    }

    const esc = ns.storage.escapeHtml;
    listHost.innerHTML = sliced.pageItems
      .map(function (bk) {
        const meta = ns.BOOKING_STATUS_META[bk.status] || { label: bk.status, badge: "secondary" };
        return `
          <div class="col-md-6">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-body p-4 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <span class="fw-bold num-text text-cobalt">${esc(bk.id)}</span>
                    <h3 class="h5 font-serif fw-bold text-cobalt mb-0 mt-1">${esc(bk.tableName)} • ${esc(bk.area)}</h3>
                  </div>
                  <span class="badge rounded-pill bg-${meta.badge} fw-medium">${esc(meta.label)}</span>
                </div>

                <div class="bg-plaster rounded-3 p-3 small d-grid gap-2 mb-3 flex-grow-1">
                  <div class="d-flex justify-content-between">
                    <span class="text-muted"><i class="bi bi-calendar-event me-1"></i>Thời gian hẹn:</span>
                    <strong class="num-text text-cobalt">${esc(bk.time)} • ${ns.storage.formatDateVN(bk.date)}</strong>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted"><i class="bi bi-people me-1"></i>Số lượng khách:</span>
                    <span class="num-text fw-semibold">${bk.guestCount} người</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted"><i class="bi bi-telephone me-1"></i>Người đặt:</span>
                    <span>${esc(bk.customerName)} (<span class="num-text">${esc(bk.customerPhone)}</span>)</span>
                  </div>
                  ${bk.note ? `<div class="pt-1 border-top text-muted fst-italic">Ghi chú: ${esc(bk.note)}</div>` : ""}
                </div>

                <div class="d-flex justify-content-between align-items-center gap-2">
                  <span class="small text-muted num-text">Tạo lúc ${ns.storage.formatDateTimeVN(bk.createdAt)}</span>
                  ${
                    bk.status === "pending"
                      ? `
                        <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3" data-cancel-booking="${esc(bk.id)}">
                          <i class="bi bi-x-circle me-1"></i>Hủy lịch hẹn
                        </button>
                      `
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function bindMyActivityEvents() {
    const filterHost = document.getElementById("myOrderStatusFilter");
    const ordersHost = document.getElementById("myOrdersListHost");
    const bookingsHost = document.getElementById("myBookingsListHost");

    if (filterHost) {
      filterHost.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-order-filter]");
        if (!btn) return;
        orderFilter = btn.getAttribute("data-order-filter");
        orderPage = 1;
        filterHost.querySelectorAll("[data-order-filter]").forEach(function (b) {
          const active = b.getAttribute("data-order-filter") === orderFilter;
          b.className = `btn btn-sm rounded-pill px-3 text-nowrap ${active ? "btn-primary" : "btn-outline-primary"}`;
        });
        renderMyOrders();
      });
    }

    const ordSortSel = document.getElementById("myOrdersSortSelect");
    if (ordSortSel) {
      ordSortSel.addEventListener("change", function () {
        orderSort = this.value;
        orderPage = 1;
        renderMyOrders();
      });
    }

    const ordPagEl = document.getElementById("myOrdersPagination");
    if (ordPagEl) {
      ordPagEl.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-my-ord-page]");
        if (!btn) return;
        const p = parseInt(btn.getAttribute("data-my-ord-page"), 10);
        if (!Number.isNaN(p) && p >= 1) {
          orderPage = p;
          renderMyOrders();
        }
      });
    }

    const bkSortSel = document.getElementById("myBookingsSortSelect");
    if (bkSortSel) {
      bkSortSel.addEventListener("change", function () {
        bookingSort = this.value;
        bookingPage = 1;
        renderMyBookings();
      });
    }

    const bkPagEl = document.getElementById("myBookingsPagination");
    if (bkPagEl) {
      bkPagEl.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-my-bk-page]");
        if (!btn) return;
        const p = parseInt(btn.getAttribute("data-my-bk-page"), 10);
        if (!Number.isNaN(p) && p >= 1) {
          bookingPage = p;
          renderMyBookings();
        }
      });
    }

    if (ordersHost) {
      ordersHost.addEventListener("click", async function (event) {
        const rateBtn = event.target.closest("[data-rate-order]");
        if (rateBtn) {
          const ordId = rateBtn.getAttribute("data-rate-order");
          const ord = ns.storage.getOrders().find(function (o) { return o.id === ordId; });
          if (ord) {
            ns.ui.openOrderFeedbackModal(ord, function () {
              renderMyOrders();
            });
          }
          return;
        }

        const qrBtn = event.target.closest("[data-open-order-qr]");
        if (qrBtn) {
          const ordId = qrBtn.getAttribute("data-open-order-qr");
          const ord = ns.storage.getOrders().find(function (o) { return o.id === ordId; });
          if (ord) {
            ns.ui.openPaymentQrModal(ord.subtotal, `TT ${ord.id}`);
          }
          return;
        }

        const invBtn = event.target.closest("[data-view-my-invoice]");
        if (invBtn) {
          const invId = invBtn.getAttribute("data-view-my-invoice");
          const inv = ns.storage.getInvoices().find(function (i) { return i.id === invId; });
          if (inv) {
            ns.ui.openInvoiceModal(inv);
          }
          return;
        }

        const cancelBtn = event.target.closest("[data-cancel-order]");
        if (!cancelBtn) return;
        const orderId = cancelBtn.getAttribute("data-cancel-order");
        const ok = await ns.ui.confirmDialog({
          title: "Hủy đơn gọi món",
          message: `Bạn chắc chắn muốn hủy đơn ${orderId} chứ?`,
          confirmText: "Đồng ý hủy đơn",
          confirmClass: "btn-danger"
        });
        if (!ok) return;

        const user = ns.auth.getCurrentUser();
        const orders = ns.storage.getOrders();
        const target = orders.find(function (o) { return o.id === orderId && o.userId === user.userId; });
        if (!target) return;

        if (target.status !== "pending") {
          ns.ui.showToast("Quầy đã bắt đầu xử lý đơn này nên không thể hủy trực tuyến nữa.", "warning");
          renderMyOrders();
          return;
        }

        target.status = "cancelled";
        target.updatedAt = new Date().toISOString();
        ns.storage.saveOrders(orders);
        ns.ui.showToast(`Đã hủy đơn ${orderId}.`, "secondary");
        renderMyOrders();
      });
    }

    if (bookingsHost) {
      bookingsHost.addEventListener("click", async function (event) {
        const cancelBtn = event.target.closest("[data-cancel-booking]");
        if (!cancelBtn) return;
        const bookingId = cancelBtn.getAttribute("data-cancel-booking");
        const ok = await ns.ui.confirmDialog({
          title: "Hủy lịch đặt bàn",
          message: `Bạn muốn hủy lịch đặt bàn ${bookingId} chứ?`,
          confirmText: "Hủy lịch đặt",
          confirmClass: "btn-danger"
        });
        if (!ok) return;

        const user = ns.auth.getCurrentUser();
        const bookings = ns.storage.getBookings();
        const target = bookings.find(function (b) { return b.id === bookingId && b.userId === user.userId; });
        if (!target) return;

        if (target.status !== "pending") {
          ns.ui.showToast("Lịch đặt này đã được quán xác nhận nên không thể tự hủy.", "warning");
          renderMyBookings();
          return;
        }

        target.status = "cancelled";
        ns.storage.saveBookings(bookings);
        ns.ui.showToast(`Đã hủy lịch đặt bàn ${bookingId}.`, "secondary");
        renderMyBookings();
      });
    }
  }

  function checkInitialTabParam() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "bookings" || window.location.hash === "#bookings") {
      const btn = document.getElementById("bookings-tab-btn");
      if (btn && window.bootstrap && window.bootstrap.Tab) {
        window.bootstrap.Tab.getOrCreateInstance(btn).show();
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderMyOrders();
    renderMyBookings();
    bindMyActivityEvents();
    checkInitialTabParam();
  });
})(window.Portico);
