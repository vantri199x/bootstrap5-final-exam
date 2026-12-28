(function (ns) {
  function populateTableOptions() {
    const select = document.getElementById("orderTableSelect");
    const hint = document.getElementById("myBookingHint");
    if (!select) {
      return;
    }
    const user = ns.auth.getCurrentUser();
    const tables = ns.storage.getTables();
    const esc = ns.storage.escapeHtml;

    const myActiveBookings = user
      ? ns.storage.getBookings().filter(function (b) {
          return b.userId === user.userId && ["pending", "confirmed", "seated"].includes(b.status);
        })
      : [];
    const preselectedTableId = myActiveBookings.length ? myActiveBookings[0].tableId : "";

    let html = `<option value="">-- Chọn số bàn --</option>`;
    ns.AREAS.forEach(function (area) {
      const areaTables = tables.filter(function (t) { return t.area === area; });
      html += `<optgroup label="${esc(area)}">`;
      areaTables.forEach(function (table) {
        const live = ns.storage.computeTableLiveStatus(table);
        const selectedAttr = table.id === preselectedTableId ? "selected" : "";
        html += `<option value="${esc(table.id)}" ${selectedAttr}>${esc(table.name)} (${table.capacity} ghế • ${esc(live.label)})</option>`;
      });
      html += `</optgroup>`;
    });
    select.innerHTML = html;

    if (hint) {
      if (myActiveBookings.length) {
        const bk = myActiveBookings[0];
        hint.textContent = `Đã điền sẵn ${bk.tableName} theo lịch đặt lúc ${bk.time} ngày ${ns.storage.formatDateVN(bk.date)} của bạn.`;
      } else {
        hint.textContent = "Chưa có bàn trước? Bạn có thể chọn bàn đang ngồi hoặc sang mục Đặt bàn.";
      }
    }
  }

  function renderCartPage() {
    const emptyState = document.getElementById("cartEmptyState");
    const contentRow = document.getElementById("cartContentRow");
    const tbody = document.getElementById("cartTableBody");
    const qtyLabel = document.getElementById("cartTotalQtyLabel");
    const summaryCount = document.getElementById("summaryItemCount");
    const summarySubtotal = document.getElementById("summarySubtotal");
    if (!tbody || !emptyState || !contentRow) {
      return;
    }

    const items = ns.storage.getCartDetailed();
    const totalCount = ns.storage.getCartCount();
    const subtotal = ns.storage.getCartSubtotal();

    if (qtyLabel) qtyLabel.textContent = String(totalCount);
    if (summaryCount) summaryCount.textContent = `${totalCount} món`;
    if (summarySubtotal) summarySubtotal.textContent = ns.storage.formatCurrency(subtotal);

    if (!items.length) {
      emptyState.classList.remove("d-none");
      contentRow.classList.add("d-none");
      return;
    }

    emptyState.classList.add("d-none");
    contentRow.classList.remove("d-none");

    const esc = ns.storage.escapeHtml;
    tbody.innerHTML = items
      .map(function (item) {
        return `
          <div class="cart-item-card p-3 px-sm-4" data-cart-row="${esc(item.itemKey)}">
            <div class="row g-3 align-items-center">
              <div class="col-12 col-md-6">
                <div class="d-flex align-items-start gap-3">
                  <img
                    src="${esc(item.image)}"
                    alt="${esc(item.productName)}"
                    width="74"
                    height="56"
                    class="rounded-3 object-fit-cover border flex-shrink-0"
                    data-fallback="dish"
                  >
                  <div class="flex-grow-1" style="min-width: 0;">
                    <div class="fw-bold text-cobalt">${esc(item.productName)}</div>
                    <div class="small text-muted num-text mb-2">
                      Đơn giá: ${ns.storage.formatCurrency(item.unitPrice)}
                      ${item.available ? "" : `<span class="badge bg-danger ms-2">Vừa tạm hết</span>`}
                    </div>
                    <input
                      type="text"
                      class="form-control form-control-sm"
                      maxlength="120"
                      placeholder="Ghi chú món này (ít đá, ít ngọt...)"
                      value="${esc(item.note)}"
                      data-cart-note="${esc(item.itemKey)}"
                    >
                  </div>
                </div>
              </div>

              <div class="col-6 col-md-3">
                <div class="input-group input-group-sm" style="max-width: 124px;">
                  <button class="btn btn-outline-primary" type="button" data-cart-step="-1" data-item-key="${esc(item.itemKey)}">
                    <i class="bi bi-dash"></i>
                  </button>
                  <input
                    type="number"
                    class="form-control text-center num-text"
                    min="1"
                    max="99"
                    value="${item.quantity}"
                    data-cart-qty="${esc(item.itemKey)}"
                  >
                  <button class="btn btn-outline-primary" type="button" data-cart-step="1" data-item-key="${esc(item.itemKey)}">
                    <i class="bi bi-plus"></i>
                  </button>
                </div>
              </div>

              <div class="col-6 col-md-3 d-flex justify-content-end align-items-center gap-3">
                <span class="num-text text-terracotta text-nowrap fs-6">
                  ${ns.storage.formatCurrency(item.lineTotal)}
                </span>
                <button type="button" class="btn btn-sm btn-outline-danger rounded-circle flex-shrink-0" data-cart-delete="${esc(item.itemKey)}" title="Bỏ món">
                  <i class="bi bi-x-lg"></i>
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    ns.ui.applyImageFallbacks(tbody);
  }

  function toggleOrderTypeUI() {
    const dineInRadio = document.getElementById("orderTypeDineIn");
    const tableBox = document.getElementById("dineInTableBox");
    const tableSelect = document.getElementById("orderTableSelect");
    if (!dineInRadio || !tableBox || !tableSelect) {
      return;
    }
    const isDineIn = dineInRadio.checked;
    tableBox.classList.toggle("d-none", !isDineIn);
    tableSelect.required = isDineIn;
    if (!isDineIn) {
      tableSelect.classList.remove("is-invalid");
    }
  }

  function bindCartEvents() {
    const tbody = document.getElementById("cartTableBody");
    const clearBtn = document.getElementById("btnClearCart");
    const previewQrBtn = document.getElementById("btnPreviewShopQr");
    const form = document.getElementById("placeOrderForm");

    if (previewQrBtn) {
      previewQrBtn.addEventListener("click", function () {
        const user = ns.auth.getCurrentUser();
        const memo = user ? `PORTICO ${user.username.toUpperCase()}` : "CAFFE PORTICO";
        ns.ui.openPaymentQrModal(ns.storage.getCartSubtotal(), memo);
      });
    }
    const radios = document.querySelectorAll('input[name="orderType"]');

    radios.forEach(function (r) {
      r.addEventListener("change", toggleOrderTypeUI);
    });

    if (tbody) {
      tbody.addEventListener("click", function (event) {
        const stepBtn = event.target.closest("[data-cart-step]");
        if (stepBtn) {
          const itemKey = stepBtn.getAttribute("data-item-key");
          const delta = parseInt(stepBtn.getAttribute("data-cart-step"), 10);
          const item = ns.storage.getCart().find(function (i) { return i.itemKey === itemKey; });
          if (!item) return;
          const nextQty = (Number(item.quantity) || 1) + delta;
          if (nextQty <= 0) {
            ns.storage.removeCartItem(itemKey);
            ns.ui.showToast("Đã bỏ món khỏi giỏ.", "secondary");
          } else {
            ns.storage.updateCartItem(itemKey, nextQty, item.note);
          }
          return;
        }

        const delBtn = event.target.closest("[data-cart-delete]");
        if (delBtn) {
          ns.storage.removeCartItem(delBtn.getAttribute("data-cart-delete"));
          ns.ui.showToast("Đã bỏ món khỏi giỏ.", "secondary");
        }
      });

      tbody.addEventListener("change", function (event) {
        const qtyInput = event.target.closest("[data-cart-qty]");
        if (qtyInput) {
          const key = qtyInput.getAttribute("data-cart-qty");
          const qty = Math.max(1, Math.min(99, parseInt(qtyInput.value, 10) || 1));
          const current = ns.storage.getCart().find(function (i) { return i.itemKey === key; });
          if (current) {
            ns.storage.updateCartItem(key, qty, current.note);
          }
          return;
        }

        const noteInput = event.target.closest("[data-cart-note]");
        if (noteInput) {
          const key = noteInput.getAttribute("data-cart-note");
          const current = ns.storage.getCart().find(function (i) { return i.itemKey === key; });
          if (current) {
            ns.storage.updateCartItem(key, current.quantity, noteInput.value);
            ns.ui.showToast("Đã lưu ghi chú cho món.", "primary");
          }
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", async function () {
        const ok = await ns.ui.confirmDialog({
          title: "Xóa toàn bộ giỏ món",
          message: "Bạn muốn bỏ hết tất cả các món đang có trong giỏ chứ?",
          confirmText: "Xóa hết giỏ",
          confirmClass: "btn-danger"
        });
        if (ok) {
          ns.storage.clearCart();
          ns.ui.showToast("Đã làm trống giỏ món.", "secondary");
        }
      });
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const user = ns.auth.getCurrentUser();
        if (!user) {
          window.location.href = "login.html?redirect=cart.html";
          return;
        }

        const items = ns.storage.getCartDetailed();
        if (!items.length) {
          ns.ui.showToast("Giỏ món đang trống, bạn chọn món trước nhé.", "warning");
          return;
        }

        const unavailable = items.find(function (i) { return !i.available; });
        if (unavailable) {
          ns.ui.showToast(`Món "${unavailable.productName}" hiện vừa hết, vui lòng bỏ món này khỏi giỏ trước khi gửi đơn.`, "danger");
          return;
        }

        const isDineIn = document.getElementById("orderTypeDineIn").checked;
        const tableSelect = document.getElementById("orderTableSelect");
        let tableId = "";
        let tableName = "Mang đi";

        if (isDineIn) {
          tableId = tableSelect.value;
          if (!tableId) {
            tableSelect.classList.add("is-invalid");
            ns.ui.showToast("Bạn chọn số bàn giúp quán nhé.", "warning");
            return;
          }
          tableSelect.classList.remove("is-invalid");
          const table = ns.storage.getTableById(tableId);
          tableName = table ? table.name : "Tại bàn";
        }

        const snapshotItems = items.map(function (i) {
          return {
            productId: i.productId,
            productName: i.productName,
            unitPrice: i.unitPrice,
            quantity: i.quantity,
            note: i.note,
            lineTotal: i.lineTotal
          };
        });
        const subtotal = snapshotItems.reduce(function (s, i) { return s + i.lineTotal; }, 0);
        const nowIso = new Date().toISOString();

        const newOrder = {
          id: ns.storage.generateId("ORD"),
          userId: user.userId,
          customerName: user.fullName,
          orderType: isDineIn ? "dine-in" : "takeaway",
          tableId: tableId,
          tableName: tableName,
          items: snapshotItems,
          subtotal: subtotal,
          status: "pending",
          note: document.getElementById("orderGeneralNote").value.trim(),
          createdBy: user.fullName,
          createdAt: nowIso,
          updatedAt: nowIso
        };

        const orders = ns.storage.getOrders();
        orders.unshift(newOrder);
        ns.storage.saveOrders(orders);
        ns.storage.clearCart();

        ns.auth.setFlashMessage(`Đã gửi đơn ${newOrder.id} tới quầy pha chế!`, "success");
        window.location.href = "my-orders.html";
      });
    }

    window.addEventListener("portico:cart-updated", renderCartPage);
  }

  document.addEventListener("DOMContentLoaded", function () {
    populateTableOptions();
    toggleOrderTypeUI();
    renderCartPage();
    bindCartEvents();
  });
})(window.Portico);
