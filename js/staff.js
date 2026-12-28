(function (ns) {
  const POS_PAGE_SIZE = 6;
  const ORDER_PAGE_SIZE = 6;
  const BOOKING_PAGE_SIZE = 6;

  const state = {
    tableFilter: "all",
    orderFilter: "all",
    orderSearch: "",
    orderSort: "date-desc",
    orderPage: 1,
    bookingFilter: "all",
    bookingSort: "slot-desc",
    bookingPage: 1,
    posCategory: "all",
    posSearch: "",
    posSort: "default",
    posPage: 1,
    posTicket: [],
    checkoutOrder: null
  };

  function showTab(tabButtonId) {
    const btn = document.getElementById(tabButtonId);
    if (btn && window.bootstrap && window.bootstrap.Tab) {
      window.bootstrap.Tab.getOrCreateInstance(btn).show();
    }
  }

  function renderHeaderAndKpis() {
    const user = ns.auth.getCurrentUser();
    const badge = document.getElementById("staffShiftBadge");
    if (badge && user) {
      badge.textContent = `Nhân sự trực: ${user.fullName} (${ns.auth.getRoleLabel(user.role)})`;
    }

    const tables = ns.storage.getTables();
    let freeCount = 0;
    let busyCount = 0;
    tables.forEach(function (t) {
      const live = ns.storage.computeTableLiveStatus(t);
      if (live.code === "available") freeCount += 1;
      else busyCount += 1;
    });

    const orders = ns.storage.getOrders();
    const activeOrders = orders.filter(function (o) {
      return ["pending", "preparing", "served"].includes(o.status);
    });
    const pendingOrders = orders.filter(function (o) { return o.status === "pending"; });
    const pendingBookings = ns.storage.getBookings().filter(function (b) { return b.status === "pending"; });

    document.getElementById("kpiTablesFree").textContent = String(freeCount);
    document.getElementById("kpiTablesBusy").textContent = String(busyCount);
    document.getElementById("kpiActiveOrders").textContent = String(activeOrders.length);
    document.getElementById("kpiPendingBookings").textContent = String(pendingBookings.length);
    document.getElementById("badgePendingOrders").textContent = String(pendingOrders.length);
    document.getElementById("badgePendingBookings").textContent = String(pendingBookings.length);
  }

  function renderTableMap() {
    const host = document.getElementById("staffTablesMapHost");
    if (!host) return;
    const esc = ns.storage.escapeHtml;
    const tables = ns.storage.getTables();

    host.innerHTML = ns.AREAS.map(function (area) {
      const areaTables = tables.filter(function (t) {
        if (t.area !== area) return false;
        if (state.tableFilter === "all") return true;
        return ns.storage.computeTableLiveStatus(t).code === state.tableFilter;
      });

      if (!areaTables.length) {
        return "";
      }

      const cardsHtml = areaTables
        .map(function (table) {
          const live = ns.storage.computeTableLiveStatus(table);
          const cardCls =
            live.code === "occupied"
              ? "status-occupied"
              : live.code === "reserved"
              ? "status-reserved"
              : "status-available";

          let detailHtml = `<div class="small text-muted">Sẵn sàng đón khách mới</div>`;
          let actionsHtml = `
            <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-table-open-pos="${esc(table.id)}">
              <i class="bi bi-plus-lg me-1"></i>Tạo đơn
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-2" data-table-manual="${esc(table.id)}" data-next-manual="reserved" title="Đánh dấu giữ bàn">
              Giữ bàn
            </button>
          `;

          if (live.code === "reserved") {
            if (live.activeBooking) {
              detailHtml = `
                <div class="small fw-semibold text-dark">${esc(live.activeBooking.customerName)} (${live.activeBooking.guestCount} khách)</div>
                <div class="small text-muted num-text">Hẹn lúc ${esc(live.activeBooking.time)} • ${ns.storage.formatDateVN(live.activeBooking.date)}</div>
              `;
              actionsHtml = `
                <button type="button" class="btn btn-sm btn-terracotta rounded-pill px-3" data-seat-booking="${esc(live.activeBooking.id)}">
                  Nhận bàn &amp; Lên đơn
                </button>
              `;
            } else {
              detailHtml = `<div class="small text-muted">Đang giữ bàn thủ công tại quầy</div>`;
              actionsHtml = `
                <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-table-open-pos="${esc(table.id)}">Lên đơn</button>
                <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-2" data-table-manual="${esc(table.id)}" data-next-manual="available">Trả trống</button>
              `;
            }
          } else if (live.code === "occupied") {
            if (live.activeOrder) {
              const ord = live.activeOrder;
              const ordMeta = ns.ORDER_STATUS_META[ord.status] || { label: ord.status };
              detailHtml = `
                <div class="small fw-semibold text-cobalt num-text">${esc(ord.id)} • ${esc(ordMeta.label)}</div>
                <div class="small num-text text-terracotta fw-bold">${ns.storage.formatCurrency(ord.subtotal)}</div>
              `;
              if (ord.status === "pending") {
                actionsHtml = `
                  <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-advance-order="${esc(ord.id)}" data-target-status="preparing">Nhận pha</button>
                  <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-2" data-focus-order="${esc(ord.id)}">Chi tiết</button>
                `;
              } else if (ord.status === "preparing") {
                actionsHtml = `
                  <button type="button" class="btn btn-sm btn-olive bg-olive text-white rounded-pill px-3" data-advance-order="${esc(ord.id)}" data-target-status="served">Đã bưng món</button>
                `;
              } else if (ord.status === "served") {
                actionsHtml = `
                  <button type="button" class="btn btn-sm btn-terracotta rounded-pill px-3" data-open-checkout="${esc(ord.id)}">
                    <i class="bi bi-cash-coin me-1"></i>Thu tiền
                  </button>
                `;
              }
            } else {
              detailHtml = `<div class="small text-muted">Khách đã vào bàn, chờ gọi món</div>`;
              actionsHtml = `
                <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-table-open-pos="${esc(table.id)}">Lên đơn</button>
                <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-2" data-table-manual="${esc(table.id)}" data-next-manual="available">Trả trống</button>
              `;
            }
          }

          return `
            <div class="col-sm-6 col-md-4 col-xl-3">
              <div class="card table-slot-card h-100 p-3 ${cardCls}">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h4 class="h6 font-serif fw-bold text-cobalt mb-0">${esc(table.name)}</h4>
                    <span class="small text-muted num-text text-nowrap"><i class="bi bi-people me-1"></i>Tối đa ${table.capacity} ghế</span>
                  </div>
                  <span class="badge rounded-pill ${live.badgeClass} fw-medium text-nowrap">${esc(live.label)}</span>
                </div>
                <div class="my-2 flex-grow-1">${detailHtml}</div>
                <div class="d-flex flex-wrap gap-2 pt-2 border-top">${actionsHtml}</div>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <div class="mb-4">
          <h3 class="h6 font-serif fw-bold text-cobalt border-bottom pb-2 mb-3">
            <i class="bi bi-columns-gap text-terracotta me-2"></i>${esc(area)}
          </h3>
          <div class="row g-3">${cardsHtml}</div>
        </div>
      `;
    }).join("");

    if (!host.innerHTML.trim()) {
      host.innerHTML = `<div class="card border-0 shadow-sm rounded-4 p-4 text-center text-muted">Không có bàn nào ở trạng thái đang lọc.</div>`;
    }
  }

  function populatePosSelectors() {
    const catSelect = document.getElementById("posCategorySelect");
    const tableSelect = document.getElementById("posTableSelect");
    const esc = ns.storage.escapeHtml;

    if (catSelect && catSelect.options.length <= 1) {
      catSelect.innerHTML =
        `<option value="all">Tất cả danh mục</option>` +
        ns.CATEGORIES.map(function (c) {
          return `<option value="${esc(c)}">${esc(c)}</option>`;
        }).join("");
    }

    if (tableSelect) {
      const prev = tableSelect.value;
      const tables = ns.storage.getTables();
      tableSelect.innerHTML = ns.AREAS.map(function (area) {
        const opts = tables
          .filter(function (t) { return t.area === area; })
          .map(function (t) {
            const live = ns.storage.computeTableLiveStatus(t);
            return `<option value="${esc(t.id)}">${esc(t.name)} (${t.capacity} ghế • ${esc(live.label)})</option>`;
          })
          .join("");
        return `<optgroup label="${esc(area)}">${opts}</optgroup>`;
      }).join("");
      if (prev) {
        tableSelect.value = prev;
      }
    }
  }

  function renderPosProducts() {
    const grid = document.getElementById("posProductsGrid");
    const pagHost = document.getElementById("posProductsPagination");
    const infoEl = document.getElementById("posProductsPageInfo");
    if (!grid) return;
    const esc = ns.storage.escapeHtml;
    const kw = state.posSearch.trim().toLowerCase();
    const list = ns.storage.getProducts().filter(function (p) {
      if (state.posCategory !== "all" && p.category !== state.posCategory) return false;
      if (kw && !`${p.name} ${p.category}`.toLowerCase().includes(kw)) return false;
      return true;
    });

    if (state.posSort === "price-asc") {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (state.posSort === "price-desc") {
      list.sort(function (a, b) { return b.price - a.price; });
    } else if (state.posSort === "name-asc") {
      list.sort(function (a, b) { return a.name.localeCompare(b.name, "vi"); });
    }

    const sliced = ns.ui.paginateSlice(list, state.posPage, POS_PAGE_SIZE);
    state.posPage = sliced.currentPage;

    if (infoEl) {
      infoEl.innerHTML = sliced.totalItems
        ? `Món <strong class="num-text text-cobalt">${sliced.fromItem}–${sliced.toItem}</strong> / <strong class="num-text text-cobalt">${sliced.totalItems}</strong>`
        : "0 món phù hợp";
    }
    if (pagHost) {
      pagHost.innerHTML = sliced.totalItems
        ? ns.ui.buildPaginationHtml(sliced.currentPage, sliced.totalPages, "data-pos-page")
        : "";
    }

    if (!sliced.totalItems) {
      grid.innerHTML = `<div class="col-12 py-4 text-center small text-muted">Không có món nào khớp từ khóa tìm kiếm.</div>`;
      return;
    }

    grid.innerHTML = sliced.pageItems
      .map(function (p) {
        return `
          <div class="col-6 col-md-4">
            <div
              class="pos-product-tile p-2 h-100 d-flex flex-column ${p.available ? "" : "disabled-tile"}"
              data-pos-add="${esc(p.id)}"
            >
              <div class="d-flex align-items-center gap-2 mb-2">
                <img src="${esc(p.image)}" alt="${esc(p.name)}" width="46" height="46" class="rounded-3 object-fit-cover border flex-shrink-0" data-fallback="dish">
                <div class="small fw-bold text-cobalt lh-sm">${esc(p.name)}</div>
              </div>
              <div class="mt-auto d-flex justify-content-between align-items-center pt-1 border-top">
                <span class="small num-text text-terracotta">${ns.storage.formatCurrency(p.price)}</span>
                <span class="badge rounded-pill ${p.available ? "bg-sand-subtle text-cobalt" : "bg-danger"} fw-medium" style="font-size: 0.68rem;">
                  ${p.available ? "+ Chọn" : "Tạm hết"}
                </span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    ns.ui.applyImageFallbacks(grid);
  }

  function renderPosTicket() {
    const host = document.getElementById("posTicketItemsHost");
    const countEl = document.getElementById("posTicketCount");
    const subEl = document.getElementById("posTicketSubtotal");
    if (!host) return;
    const esc = ns.storage.escapeHtml;

    let totalQty = 0;
    let subtotal = 0;
    state.posTicket.forEach(function (entry) {
      totalQty += entry.quantity;
      subtotal += entry.unitPrice * entry.quantity;
    });

    if (countEl) countEl.textContent = String(totalQty);
    if (subEl) subEl.textContent = ns.storage.formatCurrency(subtotal);

    const mobileBar = document.getElementById("posMobileJumpBar");
    const mobileCount = document.getElementById("posMobileJumpCount");
    const mobileTotal = document.getElementById("posMobileJumpTotal");
    if (mobileBar && mobileCount && mobileTotal) {
      mobileBar.classList.toggle("d-none", totalQty === 0);
      mobileCount.textContent = String(totalQty);
      mobileTotal.textContent = `${ns.storage.formatCurrency(subtotal)} ↓`;
    }

    if (!state.posTicket.length) {
      host.innerHTML = `
        <div class="text-center py-4 small text-muted">
          <i class="bi bi-hand-index-thumb fs-4 d-block mb-1 text-cobalt"></i>
          Bấm vào món bên trái để đưa vào phiếu order.
        </div>
      `;
      return;
    }

    host.innerHTML = state.posTicket
      .map(function (entry, idx) {
        return `
          <div class="bg-white rounded-3 p-2 mb-2 border">
            <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
              <div class="small fw-bold text-cobalt">${esc(entry.productName)}</div>
              <div class="d-flex align-items-center gap-1">
                <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" data-pos-step="-1" data-pos-idx="${idx}">-</button>
                <span class="small num-text px-1">${entry.quantity}</span>
                <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" data-pos-step="1" data-pos-idx="${idx}">+</button>
                <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 ms-1" data-pos-del="${idx}"><i class="bi bi-x"></i></button>
              </div>
            </div>
            <div class="d-flex justify-content-between align-items-center gap-2">
              <input
                type="text"
                class="form-control form-control-sm py-0"
                style="font-size: 0.78rem;"
                placeholder="Ghi chú món (ít đá, nóng...)"
                value="${esc(entry.note)}"
                data-pos-note="${idx}"
              >
              <span class="small num-text text-terracotta text-nowrap">${ns.storage.formatCurrency(entry.unitPrice * entry.quantity)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderOrdersQueue() {
    const tbody = document.getElementById("staffOrdersTableBody");
    const pagHost = document.getElementById("staffOrdersPagination");
    const infoEl = document.getElementById("staffOrdersPageInfo");
    if (!tbody) return;
    const esc = ns.storage.escapeHtml;
    const kw = state.orderSearch.trim().toLowerCase();
    const invoices = ns.storage.getInvoices();

    const list = ns.storage
      .getOrders()
      .filter(function (o) {
        if (state.orderFilter !== "all" && o.status !== state.orderFilter) return false;
        if (kw) {
          const hay = `${o.id} ${o.customerName} ${o.tableName}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

    list.sort(function (a, b) {
      if (state.orderSort === "date-asc") return new Date(a.createdAt) - new Date(b.createdAt);
      if (state.orderSort === "total-desc") return (Number(b.subtotal) || 0) - (Number(a.subtotal) || 0);
      if (state.orderSort === "total-asc") return (Number(a.subtotal) || 0) - (Number(b.subtotal) || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const sliced = ns.ui.paginateSlice(list, state.orderPage, ORDER_PAGE_SIZE);
    state.orderPage = sliced.currentPage;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Không có đơn gọi món nào khớp bộ lọc.</td></tr>`;
      if (infoEl) infoEl.textContent = "Hiển thị 0 đơn";
      if (pagHost) pagHost.innerHTML = "";
      return;
    }

    if (infoEl) {
      infoEl.innerHTML = `Hiển thị <strong class="num-text text-cobalt">${sliced.fromItem}–${sliced.toItem}</strong> trên tổng <strong class="num-text text-cobalt">${sliced.totalItems}</strong> đơn`;
    }
    if (pagHost) {
      pagHost.innerHTML = ns.ui.buildPaginationHtml(sliced.currentPage, sliced.totalPages, "data-sord-page");
    }

    tbody.innerHTML = sliced.pageItems
      .map(function (order) {
        const meta = ns.ORDER_STATUS_META[order.status] || { label: order.status, badge: "secondary" };
        const placeBadge = order.orderType === "dine-in"
          ? `<span class="badge bg-sand-subtle text-cobalt rounded-pill fw-medium">${esc(order.tableName)}</span>`
          : `<span class="badge bg-plaster text-terracotta border rounded-pill fw-medium">Mang đi</span>`;

        const itemsSummary = (order.items || [])
          .map(function (i) {
            return `<div class="small"><span class="num-text fw-semibold">${i.quantity}×</span> ${esc(i.productName)}${i.note ? ` <em class="text-terracotta">(${esc(i.note)})</em>` : ""}</div>`;
          })
          .join("");

        let actionBtns = "";
        if (order.status === "pending") {
          actionBtns = `
            <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-advance-order="${esc(order.id)}" data-target-status="preparing">Nhận pha</button>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-2" data-cancel-staff-order="${esc(order.id)}" title="Hủy đơn">Hủy</button>
          `;
        } else if (order.status === "preparing") {
          actionBtns = `
            <button type="button" class="btn btn-sm btn-success rounded-pill px-3" data-advance-order="${esc(order.id)}" data-target-status="served">Đã phục vụ</button>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-2" data-cancel-staff-order="${esc(order.id)}" title="Hủy đơn">Hủy</button>
          `;
        } else if (order.status === "served") {
          actionBtns = `
            <button type="button" class="btn btn-sm btn-terracotta rounded-pill px-3" data-open-checkout="${esc(order.id)}">
              <i class="bi bi-cash-coin me-1"></i>Thu tiền
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-2" data-cancel-staff-order="${esc(order.id)}" title="Hủy đơn">Hủy</button>
          `;
        } else if (order.status === "paid") {
          const inv = invoices.find(function (item) { return item.orderId === order.id; });
          if (inv) {
            actionBtns = `
              <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3" data-view-invoice="${esc(inv.id)}">
                <i class="bi bi-printer me-1"></i>Hóa đơn
              </button>
            `;
          }
        }

        return `
          <tr>
            <td class="ps-3 text-nowrap">
              <div class="fw-bold num-text text-cobalt">${esc(order.id)}</div>
              <div class="small text-muted num-text">${ns.storage.formatDateTimeVN(order.createdAt)}</div>
            </td>
            <td>
              <div class="mb-1">${placeBadge}</div>
              <div class="small fw-medium text-break">${esc(order.customerName || "Khách lẻ")}</div>
            </td>
            <td>
              ${itemsSummary}
              ${order.note ? `<div class="small text-muted fst-italic mt-1">Dặn thêm: ${esc(order.note)}</div>` : ""}
            </td>
            <td class="text-end text-nowrap num-text text-terracotta">${ns.storage.formatCurrency(order.subtotal)}</td>
            <td class="text-center text-nowrap">
              <span class="badge rounded-pill bg-${meta.badge} fw-medium">${esc(meta.label)}</span>
            </td>
            <td class="pe-3 text-end text-nowrap">
              <div class="d-inline-flex align-items-center justify-content-end gap-1 flex-nowrap">${actionBtns}</div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderBookingsQueue() {
    const tbody = document.getElementById("staffBookingsTableBody");
    const pagHost = document.getElementById("staffBookingsPagination");
    const infoEl = document.getElementById("staffBookingsPageInfo");
    if (!tbody) return;
    const esc = ns.storage.escapeHtml;

    const list = ns.storage
      .getBookings()
      .filter(function (b) {
        return state.bookingFilter === "all" || b.status === state.bookingFilter;
      });

    list.sort(function (a, b) {
      if (state.bookingSort === "slot-asc") {
        return ns.storage.parseDateAndTime(a.date, a.time) - ns.storage.parseDateAndTime(b.date, b.time);
      }
      if (state.bookingSort === "guests-desc") return (Number(b.guestCount) || 0) - (Number(a.guestCount) || 0);
      if (state.bookingSort === "guests-asc") return (Number(a.guestCount) || 0) - (Number(b.guestCount) || 0);
      return ns.storage.parseDateAndTime(b.date, b.time) - ns.storage.parseDateAndTime(a.date, a.time);
    });

    const sliced = ns.ui.paginateSlice(list, state.bookingPage, BOOKING_PAGE_SIZE);
    state.bookingPage = sliced.currentPage;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Chưa có lịch đặt bàn nào ở mục này.</td></tr>`;
      if (infoEl) infoEl.textContent = "Hiển thị 0 lịch đặt";
      if (pagHost) pagHost.innerHTML = "";
      return;
    }

    if (infoEl) {
      infoEl.innerHTML = `Hiển thị <strong class="num-text text-cobalt">${sliced.fromItem}–${sliced.toItem}</strong> trên tổng <strong class="num-text text-cobalt">${sliced.totalItems}</strong> lịch đặt bàn`;
    }
    if (pagHost) {
      pagHost.innerHTML = ns.ui.buildPaginationHtml(sliced.currentPage, sliced.totalPages, "data-sbk-page");
    }

    tbody.innerHTML = sliced.pageItems
      .map(function (bk) {
        const meta = ns.BOOKING_STATUS_META[bk.status] || { label: bk.status, badge: "secondary" };
        let btns = "";
        if (bk.status === "pending") {
          btns = `
            <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-booking-status="${esc(bk.id)}" data-next-bstatus="confirmed">Xác nhận</button>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-2" data-booking-status="${esc(bk.id)}" data-next-bstatus="cancelled">Hủy</button>
          `;
        } else if (bk.status === "confirmed") {
          btns = `
            <button type="button" class="btn btn-sm btn-terracotta rounded-pill px-3" data-seat-booking="${esc(bk.id)}">Nhận bàn &amp; Order</button>
            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-2" data-booking-status="${esc(bk.id)}" data-next-bstatus="cancelled">Hủy</button>
          `;
        } else if (bk.status === "seated") {
          btns = `
            <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3" data-table-open-pos="${esc(bk.tableId)}" data-prefill-cust="${esc(bk.customerName)}">Lên đơn</button>
            <button type="button" class="btn btn-sm btn-success rounded-pill px-3" data-booking-status="${esc(bk.id)}" data-next-bstatus="completed">Hoàn tất</button>
          `;
        }

        return `
          <tr>
            <td class="ps-3 fw-bold num-text text-cobalt text-nowrap">${esc(bk.id)}</td>
            <td class="num-text text-nowrap">${esc(bk.time)} • ${ns.storage.formatDateVN(bk.date)}</td>
            <td>
              <div class="fw-medium">${esc(bk.customerName)}</div>
              <div class="small text-muted num-text text-nowrap">${esc(bk.customerPhone)}</div>
            </td>
            <td>
              <div class="fw-semibold text-cobalt text-nowrap">${esc(bk.tableName)} • <span class="num-text">${bk.guestCount} khách</span></div>
              <div class="small text-muted">${esc(bk.area)}</div>
            </td>
            <td class="small text-muted">${bk.note ? esc(bk.note) : "—"}</td>
            <td class="text-center text-nowrap">
              <span class="badge rounded-pill bg-${meta.badge} fw-medium">${esc(meta.label)}</span>
            </td>
            <td class="pe-3 text-end text-nowrap">
              <div class="d-inline-flex align-items-center justify-content-end gap-1 flex-nowrap">${btns}</div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function refreshAllStaffViews() {
    renderHeaderAndKpis();
    renderTableMap();
    populatePosSelectors();
    renderPosProducts();
    renderPosTicket();
    renderOrdersQueue();
    renderBookingsQueue();
  }

  function openPosForTable(tableId, customerName) {
    showTab("tabBtnPosCreate");
    const dineRadio = document.getElementById("posTypeDineIn");
    const takeRadio = document.getElementById("posTypeTakeaway");
    const tableWrap = document.getElementById("posTableSelectWrap");
    const tableSelect = document.getElementById("posTableSelect");
    const custInput = document.getElementById("posCustomerName");

    if (tableId) {
      dineRadio.checked = true;
      tableWrap.classList.remove("d-none");
      populatePosSelectors();
      tableSelect.value = tableId;
      const tbl = ns.storage.getTableById(tableId);
      custInput.value = customerName || (tbl ? `Khách ${tbl.name}` : "Khách tại bàn");
    } else {
      takeRadio.checked = true;
      tableWrap.classList.add("d-none");
      custInput.value = customerName || "Khách mua mang đi";
    }
  }

  function calculateCheckoutFigures() {
    const order = state.checkoutOrder;
    if (!order) return null;
    const subtotal = Number(order.subtotal) || 0;
    const discType = document.getElementById("checkoutDiscountType").value;
    const rawDiscVal = Math.max(0, Number(document.getElementById("checkoutDiscountValue").value) || 0);
    let discountAmount = 0;
    let discountValue = rawDiscVal;

    if (discType === "percent") {
      discountValue = Math.min(100, rawDiscVal);
      discountAmount = Math.round((subtotal * discountValue) / 100);
    } else {
      discountAmount = Math.min(subtotal, Math.round(rawDiscVal));
    }

    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const vatRate = Math.max(0, Math.min(30, Number(document.getElementById("checkoutVatRate").value) || 0));
    const vatAmount = Math.round((afterDiscount * vatRate) / 100);
    const totalAmount = afterDiscount + vatAmount;
    const method = document.getElementById("payMethodTransfer").checked ? "transfer" : "cash";
    const cashReceived = method === "cash"
      ? Math.max(0, Math.round(Number(document.getElementById("checkoutCashReceived").value) || 0))
      : totalAmount;
    const changeAmount = cashReceived - totalAmount;

    return {
      subtotal: subtotal,
      discountType: discType,
      discountValue: discountValue,
      discountAmount: discountAmount,
      vatRate: vatRate,
      vatAmount: vatAmount,
      totalAmount: totalAmount,
      paymentMethod: method,
      cashReceived: cashReceived,
      changeAmount: changeAmount
    };
  }

  function updateCheckoutCalculationsUI(resetCashToTotal) {
    const calc = calculateCheckoutFigures();
    if (!calc || !state.checkoutOrder) return;
    const fmt = ns.storage.formatCurrency;

    if (resetCashToTotal) {
      document.getElementById("checkoutCashReceived").value = String(calc.totalAmount);
      calc.cashReceived = calc.totalAmount;
      calc.changeAmount = 0;
    }

    document.getElementById("checkoutSubtotalText").textContent = fmt(calc.subtotal);
    document.getElementById("checkoutDiscountText").textContent = `- ${fmt(calc.discountAmount)}`;
    document.getElementById("checkoutVatText").textContent = fmt(calc.vatAmount);
    document.getElementById("checkoutTotalText").textContent = fmt(calc.totalAmount);

    const cashPanel = document.getElementById("cashPaymentPanel");
    const transferPanel = document.getElementById("transferPaymentPanel");
    const isCash = calc.paymentMethod === "cash";
    cashPanel.classList.toggle("d-none", !isCash);
    transferPanel.classList.toggle("d-none", isCash);

    if (isCash) {
      const changeEl = document.getElementById("checkoutChangeText");
      if (calc.changeAmount >= 0) {
        changeEl.textContent = fmt(calc.changeAmount);
        changeEl.className = "fs-5 stat-number text-olive text-nowrap";
      } else {
        changeEl.textContent = `Thiếu ${fmt(Math.abs(calc.changeAmount))}`;
        changeEl.className = "fs-6 stat-number text-danger text-nowrap";
      }

      const suggestions = [
        calc.totalAmount,
        Math.ceil(calc.totalAmount / 50000) * 50000,
        Math.ceil(calc.totalAmount / 100000) * 100000,
        200000,
        500000
      ].filter(function (val, idx, arr) {
        return val >= calc.totalAmount && arr.indexOf(val) === idx;
      }).slice(0, 4);

      const quickHost = document.getElementById("quickCashButtons");
      quickHost.innerHTML = suggestions
        .map(function (amt) {
          return `<button type="button" class="btn btn-sm btn-white bg-white border rounded-pill num-text small text-nowrap" data-quick-cash="${amt}">${fmt(amt)}</button>`;
        })
        .join("");
    } else {
      const memo = `TT ${state.checkoutOrder.id}`;
      const amountEl = document.getElementById("transferAmountText");
      if (amountEl) {
        amountEl.textContent = fmt(calc.totalAmount);
      }
      document.getElementById("transferMemoText").textContent = memo;
    }
  }

  function setDiscountModeUI(mode) {
    document.getElementById("checkoutDiscountType").value = mode;
    const pctBtn = document.getElementById("discTypePercentBtn");
    const amtBtn = document.getElementById("discTypeAmountBtn");
    if (pctBtn && amtBtn) {
      pctBtn.className = `btn px-3 num-text text-nowrap ${mode === "percent" ? "btn-primary" : "btn-outline-primary"}`;
      amtBtn.className = `btn px-2 num-text text-nowrap ${mode === "amount" ? "btn-primary" : "btn-outline-primary"}`;
    }
  }

  function openCheckoutModalForOrder(orderId) {
    const order = ns.storage.getOrders().find(function (o) { return o.id === orderId; });
    if (!order) return;
    if (order.status === "paid" || order.status === "cancelled") {
      ns.ui.showToast("Đơn này đã kết thúc, không thể thu tiền lại.", "warning");
      return;
    }

    state.checkoutOrder = order;
    const esc = ns.storage.escapeHtml;
    document.getElementById("checkoutOrderId").value = order.id;
    document.getElementById("checkoutOrderHeader").textContent = order.id;
    document.getElementById("checkoutOrderPlace").textContent = order.orderType === "dine-in" ? order.tableName : "Mang đi";
    document.getElementById("checkoutCustomerInfo").textContent = `Khách: ${order.customerName || "Khách lẻ"} • ${ns.storage.formatDateTimeVN(order.createdAt)}`;

    document.getElementById("checkoutItemsList").innerHTML = (order.items || [])
      .map(function (i) {
        return `
          <div class="d-flex justify-content-between align-items-start gap-2 border-bottom border-secondary border-opacity-10 pb-2">
            <div>
              <strong class="num-text text-cobalt">${i.quantity}×</strong>
              <span class="fw-medium">${esc(i.productName)}</span>
              ${i.note ? `<div class="text-terracotta fst-italic" style="font-size: 0.78rem;">Ghi chú: ${esc(i.note)}</div>` : ""}
            </div>
            <span class="num-text text-nowrap flex-shrink-0">${ns.storage.formatCurrency(i.lineTotal)}</span>
          </div>
        `;
      })
      .join("");

    setDiscountModeUI("percent");
    document.getElementById("checkoutDiscountValue").value = "0";
    document.getElementById("checkoutVatRate").value = "8";
    document.getElementById("payMethodCash").checked = true;

    updateCheckoutCalculationsUI(true);
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById("staffCheckoutModal")).show();
  }

  function bindStaffEvents() {
    document.getElementById("tableStatusFilterGroup").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-table-filter]");
      if (!btn) return;
      state.tableFilter = btn.getAttribute("data-table-filter");
      this.querySelectorAll("[data-table-filter]").forEach(function (b) {
        b.className = `btn btn-sm rounded-pill px-3 text-nowrap ${b.getAttribute("data-table-filter") === state.tableFilter ? "btn-primary" : "btn-outline-primary"}`;
      });
      renderTableMap();
    });

    document.getElementById("btnQuickTakeawayPos").addEventListener("click", function () {
      openPosForTable("", "Khách mua mang đi");
    });

    document.addEventListener("click", async function (event) {
      const posOpenBtn = event.target.closest("[data-table-open-pos]");
      if (posOpenBtn) {
        openPosForTable(
          posOpenBtn.getAttribute("data-table-open-pos"),
          posOpenBtn.getAttribute("data-prefill-cust") || ""
        );
        return;
      }

      const manualBtn = event.target.closest("[data-table-manual]");
      if (manualBtn) {
        const tableId = manualBtn.getAttribute("data-table-manual");
        const nextManual = manualBtn.getAttribute("data-next-manual");
        const tables = ns.storage.getTables();
        const tbl = tables.find(function (t) { return t.id === tableId; });
        if (tbl) {
          tbl.manualStatus = nextManual;
          ns.storage.saveTables(tables);
          refreshAllStaffViews();
          ns.ui.showToast(`Đã cập nhật trạng thái ${tbl.name}.`, "primary");
        }
        return;
      }

      const seatBtn = event.target.closest("[data-seat-booking]");
      if (seatBtn) {
        const bkId = seatBtn.getAttribute("data-seat-booking");
        const bookings = ns.storage.getBookings();
        const bk = bookings.find(function (b) { return b.id === bkId; });
        if (bk) {
          bk.status = "seated";
          ns.storage.saveBookings(bookings);
          refreshAllStaffViews();
          ns.ui.showToast(`Khách ${bk.customerName} đã nhận ${bk.tableName}. Mời chọn món!`, "success");
          openPosForTable(bk.tableId, bk.customerName);
        }
        return;
      }

      const advBtn = event.target.closest("[data-advance-order]");
      if (advBtn) {
        const orderId = advBtn.getAttribute("data-advance-order");
        const targetStatus = advBtn.getAttribute("data-target-status");
        const orders = ns.storage.getOrders();
        const ord = orders.find(function (o) { return o.id === orderId; });
        if (ord) {
          ord.status = targetStatus;
          ord.updatedAt = new Date().toISOString();
          ns.storage.saveOrders(orders);
          refreshAllStaffViews();
          const label = ns.ORDER_STATUS_META[targetStatus] ? ns.ORDER_STATUS_META[targetStatus].label : targetStatus;
          ns.ui.showToast(`Đơn ${ord.id} → ${label}.`, "success");
        }
        return;
      }

      const focusOrderBtn = event.target.closest("[data-focus-order]");
      if (focusOrderBtn) {
        state.orderFilter = "all";
        state.orderSearch = focusOrderBtn.getAttribute("data-focus-order");
        document.getElementById("staffOrderSearch").value = state.orderSearch;
        renderOrdersQueue();
        showTab("tabBtnOrdersQueue");
        return;
      }

      const checkoutBtn = event.target.closest("[data-open-checkout]");
      if (checkoutBtn) {
        openCheckoutModalForOrder(checkoutBtn.getAttribute("data-open-checkout"));
        return;
      }

      const cancelOrdBtn = event.target.closest("[data-cancel-staff-order]");
      if (cancelOrdBtn) {
        const ordId = cancelOrdBtn.getAttribute("data-cancel-staff-order");
        const ok = await ns.ui.confirmDialog({
          title: "Hủy đơn gọi món",
          message: `Xác nhận hủy đơn ${ordId}?`,
          confirmText: "Hủy đơn này",
          confirmClass: "btn-danger"
        });
        if (!ok) return;
        const orders = ns.storage.getOrders();
        const ord = orders.find(function (o) { return o.id === ordId; });
        if (ord && ord.status !== "paid") {
          ord.status = "cancelled";
          ord.updatedAt = new Date().toISOString();
          ns.storage.saveOrders(orders);
          refreshAllStaffViews();
          ns.ui.showToast(`Đã hủy đơn ${ordId}.`, "secondary");
        }
        return;
      }

      const viewInvBtn = event.target.closest("[data-view-invoice]");
      if (viewInvBtn) {
        const invId = viewInvBtn.getAttribute("data-view-invoice");
        const inv = ns.storage.getInvoices().find(function (i) { return i.id === invId; });
        if (inv) {
          ns.ui.openInvoiceModal(inv);
        }
        return;
      }

      const bkStatusBtn = event.target.closest("[data-booking-status]");
      if (bkStatusBtn) {
        const bkId = bkStatusBtn.getAttribute("data-booking-status");
        const nextStatus = bkStatusBtn.getAttribute("data-next-bstatus");
        if (nextStatus === "cancelled") {
          const ok = await ns.ui.confirmDialog({
            title: "Hủy lịch đặt bàn",
            message: `Bạn muốn hủy lịch đặt bàn ${bkId} chứ?`,
            confirmText: "Hủy lịch",
            confirmClass: "btn-danger"
          });
          if (!ok) return;
        }
        const bookings = ns.storage.getBookings();
        const bk = bookings.find(function (b) { return b.id === bkId; });
        if (bk) {
          bk.status = nextStatus;
          ns.storage.saveBookings(bookings);
          if (nextStatus === "completed") {
            const tables = ns.storage.getTables();
            const tbl = tables.find(function (t) { return t.id === bk.tableId; });
            if (tbl) {
              tbl.manualStatus = "available";
              ns.storage.saveTables(tables);
            }
          }
          refreshAllStaffViews();
          ns.ui.showToast(`Đã cập nhật lịch đặt bàn ${bk.id}.`, "primary");
        }
      }
    });

    document.getElementById("posSearchInput").addEventListener("input", function () {
      state.posSearch = this.value;
      state.posPage = 1;
      renderPosProducts();
    });

    document.getElementById("posCategorySelect").addEventListener("change", function () {
      state.posCategory = this.value;
      state.posPage = 1;
      renderPosProducts();
    });

    document.getElementById("posSortSelect").addEventListener("change", function () {
      state.posSort = this.value;
      state.posPage = 1;
      renderPosProducts();
    });

    document.getElementById("posProductsPagination").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-pos-page]");
      if (!btn) return;
      const p = parseInt(btn.getAttribute("data-pos-page"), 10);
      if (!Number.isNaN(p) && p >= 1) {
        state.posPage = p;
        renderPosProducts();
      }
    });

    document.getElementById("posProductsGrid").addEventListener("click", function (event) {
      const tile = event.target.closest("[data-pos-add]");
      if (!tile) return;
      const product = ns.storage.getProductById(tile.getAttribute("data-pos-add"));
      if (!product || !product.available) {
        ns.ui.showToast("Món này hiện đang tạm hết.", "warning");
        return;
      }
      const existing = state.posTicket.find(function (i) { return i.productId === product.id && i.note === ""; });
      if (existing) {
        existing.quantity += 1;
      } else {
        state.posTicket.push({
          productId: product.id,
          productName: product.name,
          unitPrice: product.price,
          quantity: 1,
          note: ""
        });
      }
      renderPosTicket();
    });

    document.getElementById("posTicketItemsHost").addEventListener("click", function (event) {
      const stepBtn = event.target.closest("[data-pos-step]");
      if (stepBtn) {
        const idx = parseInt(stepBtn.getAttribute("data-pos-idx"), 10);
        const delta = parseInt(stepBtn.getAttribute("data-pos-step"), 10);
        if (state.posTicket[idx]) {
          state.posTicket[idx].quantity += delta;
          if (state.posTicket[idx].quantity <= 0) {
            state.posTicket.splice(idx, 1);
          }
          renderPosTicket();
        }
        return;
      }
      const delBtn = event.target.closest("[data-pos-del]");
      if (delBtn) {
        const idx = parseInt(delBtn.getAttribute("data-pos-del"), 10);
        state.posTicket.splice(idx, 1);
        renderPosTicket();
      }
    });

    document.getElementById("posTicketItemsHost").addEventListener("input", function (event) {
      const noteInput = event.target.closest("[data-pos-note]");
      if (noteInput) {
        const idx = parseInt(noteInput.getAttribute("data-pos-note"), 10);
        if (state.posTicket[idx]) {
          state.posTicket[idx].note = noteInput.value;
        }
      }
    });

    document.querySelectorAll('input[name="posOrderType"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        const isDine = document.getElementById("posTypeDineIn").checked;
        document.getElementById("posTableSelectWrap").classList.toggle("d-none", !isDine);
      });
    });

    document.getElementById("posResetTicketBtn").addEventListener("click", function () {
      state.posTicket = [];
      document.getElementById("posOrderNote").value = "";
      document.getElementById("posCustomerName").value = "Khách tại quầy";
      renderPosTicket();
    });

    document.getElementById("posCreateOrderForm").addEventListener("submit", function (event) {
      event.preventDefault();
      if (!state.posTicket.length) {
        ns.ui.showToast("Phiếu order chưa có món nào.", "warning");
        return;
      }
      const user = ns.auth.getCurrentUser();
      const isDine = document.getElementById("posTypeDineIn").checked;
      const tableId = isDine ? document.getElementById("posTableSelect").value : "";
      const table = isDine ? ns.storage.getTableById(tableId) : null;
      if (isDine && !table) {
        ns.ui.showToast("Vui lòng chọn bàn phục vụ.", "warning");
        return;
      }

      const items = state.posTicket.map(function (entry) {
        return {
          productId: entry.productId,
          productName: entry.productName,
          unitPrice: entry.unitPrice,
          quantity: entry.quantity,
          note: entry.note.trim(),
          lineTotal: entry.unitPrice * entry.quantity
        };
      });
      const subtotal = items.reduce(function (s, i) { return s + i.lineTotal; }, 0);
      const nowIso = new Date().toISOString();
      const initialStatus = document.getElementById("posInitialStatus").value || "preparing";

      const newOrder = {
        id: ns.storage.generateId("ORD"),
        userId: "",
        customerName: document.getElementById("posCustomerName").value.trim() || "Khách tại quầy",
        orderType: isDine ? "dine-in" : "takeaway",
        tableId: table ? table.id : "",
        tableName: table ? table.name : "Mang đi",
        items: items,
        subtotal: subtotal,
        status: initialStatus,
        note: document.getElementById("posOrderNote").value.trim(),
        createdBy: user ? user.fullName : "Nhân viên",
        createdAt: nowIso,
        updatedAt: nowIso
      };

      const orders = ns.storage.getOrders();
      orders.unshift(newOrder);
      ns.storage.saveOrders(orders);

      state.posTicket = [];
      document.getElementById("posOrderNote").value = "";
      refreshAllStaffViews();
      ns.ui.showToast(`Đã tạo đơn ${newOrder.id} (${newOrder.tableName})!`, "success");
      showTab("tabBtnOrdersQueue");
    });

    document.getElementById("staffOrderFilterGroup").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-sorder-filter]");
      if (!btn) return;
      state.orderFilter = btn.getAttribute("data-sorder-filter");
      state.orderPage = 1;
      this.querySelectorAll("[data-sorder-filter]").forEach(function (b) {
        b.className = `btn btn-sm rounded-pill px-3 text-nowrap ${b.getAttribute("data-sorder-filter") === state.orderFilter ? "btn-primary" : "btn-outline-primary"}`;
      });
      renderOrdersQueue();
    });

    document.getElementById("staffOrderSearch").addEventListener("input", function () {
      state.orderSearch = this.value;
      state.orderPage = 1;
      renderOrdersQueue();
    });

    document.getElementById("staffOrderSort").addEventListener("change", function () {
      state.orderSort = this.value;
      state.orderPage = 1;
      renderOrdersQueue();
    });

    document.querySelectorAll("[data-sord-th]").forEach(function (th) {
      th.addEventListener("click", function () {
        const col = th.getAttribute("data-sord-th");
        if (col === "date") state.orderSort = state.orderSort === "date-desc" ? "date-asc" : "date-desc";
        else if (col === "total") state.orderSort = state.orderSort === "total-desc" ? "total-asc" : "total-desc";
        document.getElementById("staffOrderSort").value = state.orderSort;
        state.orderPage = 1;
        renderOrdersQueue();
      });
    });

    document.getElementById("staffOrdersPagination").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-sord-page]");
      if (!btn) return;
      const p = parseInt(btn.getAttribute("data-sord-page"), 10);
      if (!Number.isNaN(p) && p >= 1) {
        state.orderPage = p;
        renderOrdersQueue();
      }
    });

    document.getElementById("staffBookingFilterGroup").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-sbooking-filter]");
      if (!btn) return;
      state.bookingFilter = btn.getAttribute("data-sbooking-filter");
      state.bookingPage = 1;
      this.querySelectorAll("[data-sbooking-filter]").forEach(function (b) {
        b.className = `btn btn-sm rounded-pill px-3 text-nowrap ${b.getAttribute("data-sbooking-filter") === state.bookingFilter ? "btn-primary" : "btn-outline-primary"}`;
      });
      renderBookingsQueue();
    });

    document.getElementById("staffBookingSort").addEventListener("change", function () {
      state.bookingSort = this.value;
      state.bookingPage = 1;
      renderBookingsQueue();
    });

    document.querySelectorAll("[data-sbk-th]").forEach(function (th) {
      th.addEventListener("click", function () {
        const col = th.getAttribute("data-sbk-th");
        if (col === "slot") state.bookingSort = state.bookingSort === "slot-desc" ? "slot-asc" : "slot-desc";
        else if (col === "guests") state.bookingSort = state.bookingSort === "guests-desc" ? "guests-asc" : "guests-desc";
        document.getElementById("staffBookingSort").value = state.bookingSort;
        state.bookingPage = 1;
        renderBookingsQueue();
      });
    });

    document.getElementById("staffBookingsPagination").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-sbk-page]");
      if (!btn) return;
      const p = parseInt(btn.getAttribute("data-sbk-page"), 10);
      if (!Number.isNaN(p) && p >= 1) {
        state.bookingPage = p;
        renderBookingsQueue();
      }
    });

    ["checkoutDiscountValue", "checkoutVatRate"].forEach(function (id) {
      const el = document.getElementById(id);
      el.addEventListener("input", function () { updateCheckoutCalculationsUI(true); });
      el.addEventListener("change", function () { updateCheckoutCalculationsUI(true); });
    });

    ["discTypePercentBtn", "discTypeAmountBtn"].forEach(function (btnId) {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener("click", function () {
          setDiscountModeUI(btn.getAttribute("data-disc-mode"));
          updateCheckoutCalculationsUI(true);
        });
      }
    });

    document.getElementById("checkoutCashReceived").addEventListener("input", function () {
      updateCheckoutCalculationsUI(false);
    });

    document.querySelectorAll('input[name="checkoutMethod"]').forEach(function (r) {
      r.addEventListener("change", function () { updateCheckoutCalculationsUI(false); });
    });

    document.getElementById("quickCashButtons").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-quick-cash]");
      if (!btn) return;
      document.getElementById("checkoutCashReceived").value = btn.getAttribute("data-quick-cash");
      updateCheckoutCalculationsUI(false);
    });

    document.getElementById("staffCheckoutForm").addEventListener("submit", function (event) {
      event.preventDefault();
      const calc = calculateCheckoutFigures();
      const order = state.checkoutOrder;
      if (!calc || !order) return;

      if (calc.paymentMethod === "cash" && calc.cashReceived < calc.totalAmount) {
        ns.ui.showToast("Số tiền khách đưa chưa đủ để thanh toán hóa đơn này.", "danger");
        return;
      }

      const staffUser = ns.auth.getCurrentUser();
      const paidAt = new Date().toISOString();
      const immutableItems = (order.items || []).map(function (i) {
        return {
          productId: i.productId,
          productName: i.productName,
          unitPrice: Number(i.unitPrice) || 0,
          quantity: Number(i.quantity) || 1,
          note: String(i.note || ""),
          lineTotal: Number(i.lineTotal) || 0
        };
      });

      const newInvoice = {
        id: ns.storage.generateId("HD"),
        orderId: order.id,
        tableId: order.tableId || "",
        tableName: order.tableName || "Mang đi",
        orderType: order.orderType,
        customerName: order.customerName || "Khách lẻ",
        staffId: staffUser ? staffUser.userId : "",
        staffName: staffUser ? staffUser.fullName : "Nhân viên",
        items: immutableItems,
        subtotal: calc.subtotal,
        discountType: calc.discountType,
        discountValue: calc.discountValue,
        discountAmount: calc.discountAmount,
        vatRate: calc.vatRate,
        vatAmount: calc.vatAmount,
        totalAmount: calc.totalAmount,
        paymentMethod: calc.paymentMethod,
        cashReceived: calc.cashReceived,
        changeAmount: Math.max(0, calc.changeAmount),
        paidAt: paidAt
      };

      const invoices = ns.storage.getInvoices();
      invoices.unshift(newInvoice);
      ns.storage.saveInvoices(invoices);

      const orders = ns.storage.getOrders();
      const targetOrder = orders.find(function (o) { return o.id === order.id; });
      if (targetOrder) {
        targetOrder.status = "paid";
        targetOrder.updatedAt = paidAt;
        ns.storage.saveOrders(orders);
      }

      if (order.tableId) {
        const tables = ns.storage.getTables();
        const tbl = tables.find(function (t) { return t.id === order.tableId; });
        if (tbl) {
          tbl.manualStatus = "available";
          ns.storage.saveTables(tables);
        }
        const bookings = ns.storage.getBookings();
        bookings.forEach(function (bk) {
          if (bk.tableId === order.tableId && bk.status === "seated") {
            bk.status = "completed";
          }
        });
        ns.storage.saveBookings(bookings);
      }

      window.bootstrap.Modal.getOrCreateInstance(document.getElementById("staffCheckoutModal")).hide();
      state.checkoutOrder = null;
      refreshAllStaffViews();
      ns.ui.showToast(`Đã thu tiền & xuất hóa đơn ${newInvoice.id}!`, "success");
      ns.ui.openInvoiceModal(newInvoice);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    refreshAllStaffViews();
    bindStaffEvents();
  });
})(window.Portico);
