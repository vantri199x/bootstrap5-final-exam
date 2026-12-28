(function (ns) {
  let selectedTableId = "";

  function getDefaultSlot() {
    const target = new Date(Date.now() + 90 * 60 * 1000);
    target.setMinutes(target.getMinutes() <= 30 ? 30 : 60, 0, 0);
    if (target.getHours() >= 21) {
      target.setDate(target.getDate() + 1);
      target.setHours(9, 0, 0, 0);
    } else if (target.getHours() < 7) {
      target.setHours(8, 0, 0, 0);
    }
    return target;
  }

  function evaluateTableAvailability(table, targetDate, guestCount) {
    if (guestCount > table.capacity) {
      return {
        selectable: false,
        reasonCode: "capacity",
        badgeText: `Tối đa ${table.capacity} khách`,
        cardClass: "bg-light border-secondary-subtle opacity-75"
      };
    }

    const validTime = !Number.isNaN(targetDate.getTime());
    if (validTime) {
      const conflictBooking = ns.storage.isTableBookedInWindow(table.id, targetDate);
      if (conflictBooking) {
        return {
          selectable: false,
          reasonCode: "conflict",
          badgeText: `Đã hẹn ${conflictBooking.time}`,
          cardClass: "status-reserved opacity-75"
        };
      }

      const diffFromNowMs = targetDate.getTime() - Date.now();
      if (diffFromNowMs >= 0 && diffFromNowMs < 90 * 60 * 1000) {
        const live = ns.storage.computeTableLiveStatus(table);
        if (live.code === "occupied") {
          return {
            selectable: false,
            reasonCode: "occupied_now",
            badgeText: "Đang có khách ngồi",
            cardClass: "status-occupied opacity-75"
          };
        }
      }
    }

    return {
      selectable: true,
      reasonCode: "ok",
      badgeText: "Còn trống",
      cardClass: "status-available"
    };
  }

  function collectSlotInputs() {
    const dateVal = document.getElementById("bookingDate").value;
    const timeVal = document.getElementById("bookingTime").value;
    const guestsVal = Math.max(1, parseInt(document.getElementById("bookingGuests").value, 10) || 1);
    const areaVal = document.getElementById("bookingArea").value;
    const targetDate = ns.storage.parseDateAndTime(dateVal, timeVal);
    return {
      dateVal: dateVal,
      timeVal: timeVal,
      guestsVal: guestsVal,
      areaVal: areaVal,
      targetDate: targetDate
    };
  }

  function renderTablesAndSelect() {
    const mapHost = document.getElementById("bookingTablesMapHost");
    const tableSelect = document.getElementById("bookingTableSelect");
    const windowLabel = document.getElementById("bookingWindowLabel");
    if (!mapHost || !tableSelect) {
      return;
    }

    const slot = collectSlotInputs();
    const esc = ns.storage.escapeHtml;
    const allTables = ns.storage.getTables();

    if (windowLabel) {
      if (!Number.isNaN(slot.targetDate.getTime())) {
        windowLabel.textContent = `Kiểm tra khung 2 tiếng quanh ${slot.timeVal} ngày ${ns.storage.formatDateVN(slot.targetDate)} cho ${slot.guestsVal} khách`;
      } else {
        windowLabel.textContent = "Chọn ngày và giờ để kiểm tra bàn trống";
      }
    }

    const evaluatedMap = {};
    allTables.forEach(function (t) {
      evaluatedMap[t.id] = evaluateTableAvailability(t, slot.targetDate, slot.guestsVal);
    });

    if (selectedTableId && (!evaluatedMap[selectedTableId] || !evaluatedMap[selectedTableId].selectable)) {
      selectedTableId = "";
    }

    const fbBox = document.getElementById("selectedTableFeedbackBox");
    if (fbBox) {
      const picked = selectedTableId ? ns.storage.getTableById(selectedTableId) : null;
      if (picked) {
        fbBox.className = "small text-olive fw-semibold mt-1";
        fbBox.innerHTML = `<i class="bi bi-check-circle-fill me-1"></i>Đang giữ chọn: ${esc(picked.name)} (${esc(picked.area)} • tối đa ${picked.capacity} ghế)`;
      } else {
        fbBox.className = "form-text small";
        fbBox.textContent = "Chỉ những bàn đủ ghế và còn trống trong khung 2 tiếng mới chọn được.";
      }
    }

    let selectHtml = `<option value="">-- Chọn bàn phù hợp --</option>`;
    ns.AREAS.forEach(function (area) {
      if (slot.areaVal !== "all" && slot.areaVal !== area) {
        return;
      }
      selectHtml += `<optgroup label="${esc(area)}">`;
      allTables
        .filter(function (t) { return t.area === area; })
        .forEach(function (t) {
          const ev = evaluatedMap[t.id];
          const disabledAttr = ev.selectable ? "" : "disabled";
          const selectedAttr = t.id === selectedTableId ? "selected" : "";
          selectHtml += `<option value="${esc(t.id)}" ${disabledAttr} ${selectedAttr}>${esc(t.name)} (${t.capacity} ghế • ${esc(ev.badgeText)})</option>`;
        });
      selectHtml += `</optgroup>`;
    });
    tableSelect.innerHTML = selectHtml;

    const visibleAreas = slot.areaVal === "all" ? ns.AREAS : [slot.areaVal];
    mapHost.innerHTML = visibleAreas
      .map(function (area) {
        const areaTables = allTables.filter(function (t) { return t.area === area; });
        const cards = areaTables
          .map(function (t) {
            const ev = evaluatedMap[t.id];
            const isSelected = t.id === selectedTableId;
            return `
              <div class="col-6 col-sm-4 col-xl-3">
                <div
                  class="card table-slot-card h-100 p-3 ${ev.cardClass} ${isSelected ? "selected-slot" : ""}"
                  data-pick-table="${esc(t.id)}"
                  data-selectable="${ev.selectable ? "1" : "0"}"
                >
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="fw-bold text-cobalt text-nowrap">${esc(t.name)}</span>
                    <span class="small num-text text-muted text-nowrap"><i class="bi bi-people me-1"></i>${t.capacity}</span>
                  </div>
                  <div class="mt-auto">
                    <span class="badge rounded-pill text-nowrap ${
                      isSelected
                        ? "bg-cobalt text-white"
                        : ev.selectable
                        ? "bg-olive text-white"
                        : ev.reasonCode === "conflict" || ev.reasonCode === "occupied_now"
                        ? "bg-warning text-dark"
                        : "bg-secondary text-white"
                    } fw-medium">
                      ${isSelected ? "Đang chọn" : esc(ev.badgeText)}
                    </span>
                  </div>
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <div class="mb-4 last-mb-0">
            <h3 class="h6 font-serif fw-bold text-cobalt border-bottom pb-2 mb-3">
              <i class="bi bi-geo-alt text-terracotta me-1"></i>${esc(area)}
            </h3>
            <div class="row g-3">${cards}</div>
          </div>
        `;
      })
      .join("");
  }

  function showFormError(msg) {
    const alertEl = document.getElementById("bookingFormAlert");
    if (!alertEl) return;
    if (!msg) {
      alertEl.classList.add("d-none");
      alertEl.textContent = "";
    } else {
      alertEl.textContent = msg;
      alertEl.classList.remove("d-none");
    }
  }

  function validateAndSubmitBooking(event) {
    event.preventDefault();
    showFormError("");

    const user = ns.auth.getCurrentUser();
    if (!user) {
      window.location.href = "login.html?redirect=booking.html";
      return;
    }

    const slot = collectSlotInputs();
    const customerName = document.getElementById("bookingCustomerName").value.trim();
    const customerPhone = document.getElementById("bookingPhone").value.trim();
    const note = document.getElementById("bookingNote").value.trim();
    const tableId = document.getElementById("bookingTableSelect").value;

    if (!slot.dateVal || !slot.timeVal || Number.isNaN(slot.targetDate.getTime())) {
      showFormError("Vui lòng chọn đầy đủ ngày và giờ bạn dự định ghé quán.");
      return;
    }

    if (slot.targetDate.getTime() <= Date.now()) {
      showFormError("Không thể đặt bàn cho thời gian đã qua. Bạn chọn giờ muộn hơn hiện tại nhé.");
      return;
    }

    const minutesOfDay = slot.targetDate.getHours() * 60 + slot.targetDate.getMinutes();
    if (minutesOfDay < 7 * 60 || minutesOfDay > 21 * 60 + 30) {
      showFormError("Quán nhận lịch đặt bàn trong khung từ 07:00 sáng đến 21:30 tối.");
      return;
    }

    if (slot.guestsVal < 1 || slot.guestsVal > 10) {
      showFormError("Số lượng khách đặt trực tuyến từ 1 đến 10 người. Đoàn đông hơn bạn gọi trực tiếp cho quán nhé.");
      return;
    }

    if (!tableId) {
      showFormError("Bạn chưa chọn bàn. Hãy bấm vào một bàn màu xanh trên sơ đồ.");
      return;
    }

    const table = ns.storage.getTableById(tableId);
    if (!table) {
      showFormError("Bàn đã chọn không hợp lệ.");
      return;
    }

    if (slot.guestsVal > table.capacity) {
      showFormError(`${table.name} chỉ ngồi tối đa ${table.capacity} khách, không đủ cho ${slot.guestsVal} khách.`);
      return;
    }

    const conflict = ns.storage.isTableBookedInWindow(table.id, slot.targetDate);
    if (conflict) {
      showFormError(`${table.name} đã có lịch đặt lúc ${conflict.time} (trùng khung giữ bàn 2 tiếng). Vui lòng chọn bàn hoặc giờ khác.`);
      renderTablesAndSelect();
      return;
    }

    const diffFromNowMs = slot.targetDate.getTime() - Date.now();
    if (diffFromNowMs < 90 * 60 * 1000 && ns.storage.computeTableLiveStatus(table).code === "occupied") {
      showFormError(`${table.name} hiện đang có khách ngồi chưa thanh toán. Bạn chọn bàn trống khác nhé.`);
      renderTablesAndSelect();
      return;
    }

    if (customerName.length < 2) {
      showFormError("Vui lòng nhập tên người đặt bàn (ít nhất 2 ký tự).");
      return;
    }

    if (!/^0\d{9,10}$/.test(customerPhone)) {
      showFormError("Số điện thoại liên hệ cần bắt đầu bằng số 0 và gồm 10–11 chữ số.");
      return;
    }

    const newBooking = {
      id: ns.storage.generateId("BK"),
      userId: user.userId,
      customerName: customerName,
      customerPhone: customerPhone,
      date: slot.dateVal,
      time: slot.timeVal,
      guestCount: slot.guestsVal,
      area: table.area,
      tableId: table.id,
      tableName: table.name,
      note: note,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    const bookings = ns.storage.getBookings();
    bookings.unshift(newBooking);
    ns.storage.saveBookings(bookings);

    ns.auth.setFlashMessage(
      `Đã gửi lịch đặt ${table.name} lúc ${slot.timeVal} ngày ${ns.storage.formatDateVN(slot.targetDate)} (Mã: ${newBooking.id})!`,
      "success"
    );
    window.location.href = "my-orders.html?tab=bookings";
  }

  function initBookingPage() {
    const user = ns.auth.getCurrentUser();
    if (!user) {
      return;
    }

    const areaSelect = document.getElementById("bookingArea");
    const esc = ns.storage.escapeHtml;
    if (areaSelect) {
      areaSelect.innerHTML =
        `<option value="all">Tất cả 3 khu vực</option>` +
        ns.AREAS.map(function (a) {
          return `<option value="${esc(a)}">${esc(a)}</option>`;
        }).join("");
    }

    const defaultSlot = getDefaultSlot();
    const dateInput = document.getElementById("bookingDate");
    const timeInput = document.getElementById("bookingTime");
    const nameInput = document.getElementById("bookingCustomerName");
    const phoneInput = document.getElementById("bookingPhone");

    if (dateInput) {
      dateInput.min = ns.storage.toDateInputValue(new Date());
      dateInput.value = ns.storage.toDateInputValue(defaultSlot);
    }
    if (timeInput) {
      timeInput.value = ns.storage.toTimeInputValue(defaultSlot);
    }
    if (nameInput) {
      nameInput.value = user.fullName || "";
    }
    if (phoneInput) {
      phoneInput.value = user.phone || "";
    }

    ["bookingDate", "bookingTime", "bookingGuests", "bookingArea"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", function () {
          showFormError("");
          renderTablesAndSelect();
        });
        el.addEventListener("change", function () {
          showFormError("");
          renderTablesAndSelect();
        });
      }
    });

    const tableSelect = document.getElementById("bookingTableSelect");
    if (tableSelect) {
      tableSelect.addEventListener("change", function () {
        selectedTableId = tableSelect.value;
        showFormError("");
        renderTablesAndSelect();
      });
    }

    const mapHost = document.getElementById("bookingTablesMapHost");
    if (mapHost) {
      mapHost.addEventListener("click", function (event) {
        const card = event.target.closest("[data-pick-table]");
        if (!card) return;
        if (card.getAttribute("data-selectable") !== "1") {
          ns.ui.showToast("Bàn này không đủ ghế hoặc đã kín lịch ở khung giờ bạn chọn.", "warning");
          return;
        }
        selectedTableId = card.getAttribute("data-pick-table");
        showFormError("");
        renderTablesAndSelect();
      });
    }

    const form = document.getElementById("bookingForm");
    if (form) {
      form.addEventListener("submit", validateAndSubmitBooking);
    }

    renderTablesAndSelect();
  }

  document.addEventListener("DOMContentLoaded", initBookingPage);
})(window.Portico);
