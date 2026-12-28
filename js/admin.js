(function (ns) {
  const INVOICE_PAGE_SIZE = 8;

  const state = {
    revPeriod: "month",
    customStart: "",
    customEnd: "",
    invSearch: "",
    invDate: "",
    invStaff: "all",
    invPage: 1,
    prodSearch: "",
    prodCategory: "all",
    prodStatus: "all"
  };

  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function endOfDay(date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  function getRevenueRange() {
    const now = new Date();
    if (state.revPeriod === "today") {
      return {
        start: startOfDay(now),
        end: endOfDay(now),
        label: `Hôm nay (${ns.storage.formatDateVN(now)})`
      };
    }
    if (state.revPeriod === "week") {
      const s = startOfDay(now);
      s.setDate(s.getDate() - 6);
      return {
        start: s,
        end: endOfDay(now),
        label: `7 ngày gần nhất (${ns.storage.formatDateVN(s)} – ${ns.storage.formatDateVN(now)})`
      };
    }
    if (state.revPeriod === "custom" && state.customStart && state.customEnd) {
      const s = startOfDay(ns.storage.parseDateAndTime(state.customStart, "00:00"));
      const e = endOfDay(ns.storage.parseDateAndTime(state.customEnd, "23:59"));
      if (!Number.isNaN(s.getTime()) && !Number.isNaN(e.getTime()) && s <= e) {
        return {
          start: s,
          end: e,
          label: `Từ ${ns.storage.formatDateVN(s)} đến ${ns.storage.formatDateVN(e)}`
        };
      }
    }
    const monthStart = startOfDay(now);
    monthStart.setDate(monthStart.getDate() - 29);
    return {
      start: monthStart,
      end: endOfDay(now),
      label: `30 ngày gần nhất (${ns.storage.formatDateVN(monthStart)} – ${ns.storage.formatDateVN(now)})`
    };
  }

  function formatShortVnd(amount) {
    const n = Math.round(Number(amount) || 0);
    if (n === 0) return "0";
    if (n >= 1000000) {
      return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace(".", ",") + "tr";
    }
    return Math.round(n / 1000) + "k";
  }

  function buildChartBuckets(invoices, range) {
    if (state.revPeriod === "today") {
      const slots = [
        { label: "07–10h", minH: 0, maxH: 9, total: 0 },
        { label: "10–13h", minH: 10, maxH: 12, total: 0 },
        { label: "13–16h", minH: 13, maxH: 15, total: 0 },
        { label: "16–19h", minH: 16, maxH: 18, total: 0 },
        { label: "19–23h", minH: 19, maxH: 23, total: 0 }
      ];
      invoices.forEach(function (inv) {
        const h = new Date(inv.paidAt).getHours();
        const slot = slots.find(function (s) { return h >= s.minH && h <= s.maxH; });
        if (slot) {
          slot.total += Number(inv.totalAmount) || 0;
        }
      });
      return slots;
    }

    const totalDays = Math.max(1, Math.round((range.end - range.start) / (24 * 3600 * 1000)));
    if (totalDays <= 10) {
      const days = [];
      for (let i = 0; i < totalDays; i += 1) {
        const d = new Date(range.start);
        d.setDate(d.getDate() + i);
        const key = ns.storage.toDateInputValue(d);
        days.push({
          key: key,
          label: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
          total: 0
        });
      }
      invoices.forEach(function (inv) {
        const k = ns.storage.toDateInputValue(new Date(inv.paidAt));
        const bucket = days.find(function (b) { return b.key === k; });
        if (bucket) {
          bucket.total += Number(inv.totalAmount) || 0;
        }
      });
      return days;
    }

    const groupCount = Math.min(10, Math.ceil(totalDays / 3));
    const stepDays = Math.ceil(totalDays / groupCount);
    const groups = [];
    for (let g = 0; g < groupCount; g += 1) {
      const gStart = new Date(range.start);
      gStart.setDate(gStart.getDate() + g * stepDays);
      if (gStart > range.end) break;
      const gEnd = new Date(gStart);
      gEnd.setDate(gEnd.getDate() + stepDays - 1);
      const cappedEnd = gEnd > range.end ? new Date(range.end) : endOfDay(gEnd);
      const startLabel = `${String(gStart.getDate()).padStart(2, "0")}/${String(gStart.getMonth() + 1).padStart(2, "0")}`;
      const endLabel = `${String(cappedEnd.getDate()).padStart(2, "0")}/${String(cappedEnd.getMonth() + 1).padStart(2, "0")}`;
      groups.push({
        startMs: gStart.getTime(),
        endMs: cappedEnd.getTime(),
        label: startLabel === endLabel ? startLabel : `${startLabel}`,
        tooltip: `${startLabel} – ${endLabel}`,
        total: 0
      });
    }
    invoices.forEach(function (inv) {
      const ms = new Date(inv.paidAt).getTime();
      const grp = groups.find(function (g) { return ms >= g.startMs && ms <= g.endMs; });
      if (grp) {
        grp.total += Number(inv.totalAmount) || 0;
      }
    });
    return groups;
  }

  function renderRevenueReport() {
    const range = getRevenueRange();
    const allInvoices = ns.storage.getInvoices();
    const inPeriod = allInvoices.filter(function (inv) {
      const t = new Date(inv.paidAt).getTime();
      return t >= range.start.getTime() && t <= range.end.getTime();
    });

    const totalRevenue = inPeriod.reduce(function (sum, inv) {
      return sum + (Number(inv.totalAmount) || 0);
    }, 0);
    const count = inPeriod.length;
    const avg = count > 0 ? Math.round(totalRevenue / count) : 0;

    let cashCount = 0;
    let transferCount = 0;
    let itemsSold = 0;
    const dishStatsMap = {};

    inPeriod.forEach(function (inv) {
      if (inv.paymentMethod === "transfer") transferCount += 1;
      else cashCount += 1;

      (inv.items || []).forEach(function (item) {
        const qty = Number(item.quantity) || 0;
        const line = Number(item.lineTotal) || 0;
        itemsSold += qty;
        const key = item.productName;
        if (!dishStatsMap[key]) {
          dishStatsMap[key] = { name: item.productName, qty: 0, revenue: 0 };
        }
        dishStatsMap[key].qty += qty;
        dishStatsMap[key].revenue += line;
      });
    });

    document.getElementById("revTotalAmount").textContent = ns.storage.formatCurrency(totalRevenue);
    document.getElementById("revPeriodSubtitle").textContent = range.label;
    document.getElementById("revInvoiceCount").textContent = `${count} đơn`;
    document.getElementById("revPaymentSplit").textContent = `${cashCount} tiền mặt • ${transferCount} chuyển khoản`;
    document.getElementById("revAverageOrder").textContent = ns.storage.formatCurrency(avg);
    document.getElementById("revItemsSold").textContent = `${itemsSold} phần`;

    const chartHost = document.getElementById("revenueBarChartHost");
    const buckets = buildChartBuckets(inPeriod, range);
    const maxVal = Math.max(1, ...buckets.map(function (b) { return b.total; }));
    const esc = ns.storage.escapeHtml;

    if (!inPeriod.length) {
      chartHost.innerHTML = `
        <div class="w-100 text-center py-5 text-muted small">
          <i class="bi bi-bar-chart display-6 d-block mb-2 text-terracotta opacity-75"></i>
          Chưa có hóa đơn thanh toán nào trong khoảng thời gian này.
        </div>
      `;
    } else {
      chartHost.innerHTML = buckets
        .map(function (b) {
          const heightPct = b.total > 0 ? Math.max(8, Math.round((b.total / maxVal) * 100)) : 2;
          const titleText = `${b.tooltip || b.label}: ${ns.storage.formatCurrency(b.total)}`;
          return `
            <div class="revenue-bar-col" title="${esc(titleText)}">
              <div class="revenue-bar-val num-text">${formatShortVnd(b.total)}</div>
              <div class="revenue-bar-track">
                <div class="revenue-bar-fill" style="height: ${heightPct}%;"></div>
              </div>
              <div class="revenue-bar-label num-text">${esc(b.label)}</div>
            </div>
          `;
        })
        .join("");
    }

    const topHost = document.getElementById("topSellingListHost");
    const topDishes = Object.values(dishStatsMap)
      .sort(function (a, b) {
        if (b.qty !== a.qty) return b.qty - a.qty;
        return b.revenue - a.revenue;
      })
      .slice(0, 6);

    if (!topDishes.length) {
      topHost.innerHTML = `<div class="text-center py-4 small text-muted">Chưa có dữ liệu món bán ra trong kỳ đang chọn.</div>`;
      return;
    }

    const maxQty = Math.max(1, topDishes[0].qty);
    topHost.innerHTML = `
      <div class="d-grid gap-3">
        ${topDishes
          .map(function (dish, idx) {
            const pct = Math.round((dish.qty / maxQty) * 100);
            return `
              <div>
                <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                  <div class="small fw-semibold text-cobalt text-truncate">
                    <span class="badge rounded-pill bg-plaster text-terracotta border me-1 num-text">#${idx + 1}</span>
                    ${esc(dish.name)}
                  </div>
                  <div class="small text-nowrap num-text">
                    <strong class="text-cobalt">${dish.qty} phần</strong>
                    <span class="text-muted ms-1">(${ns.storage.formatCurrency(dish.revenue)})</span>
                  </div>
                </div>
                <div class="progress" style="height: 7px;">
                  <div class="progress-bar bg-primary" role="progressbar" style="width: ${pct}%;" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function populateStaffFilterSelect() {
    const select = document.getElementById("invFilterStaff");
    if (!select) return;
    const prev = select.value || "all";
    const namesSet = new Set();
    ns.storage.getUsers().forEach(function (u) {
      if (u.role === "staff" || u.role === "admin") {
        namesSet.add(u.fullName);
      }
    });
    ns.storage.getInvoices().forEach(function (inv) {
      if (inv.staffName) namesSet.add(inv.staffName);
    });

    const esc = ns.storage.escapeHtml;
    select.innerHTML =
      `<option value="all">Tất cả nhân viên</option>` +
      Array.from(namesSet)
        .map(function (name) {
          return `<option value="${esc(name)}">${esc(name)}</option>`;
        })
        .join("");
    if (Array.from(namesSet).includes(prev)) {
      select.value = prev;
    }
  }

  function renderInvoiceHistory() {
    const allInvoices = ns.storage.getInvoices();
    document.getElementById("adminTotalInvoicesBadge").textContent = String(allInvoices.length);

    const kw = state.invSearch.trim().toLowerCase();
    const filtered = allInvoices
      .filter(function (inv) {
        if (kw) {
          const hay = `${inv.id} ${inv.orderId} ${inv.customerName}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        if (state.invDate) {
          const invDay = ns.storage.toDateInputValue(new Date(inv.paidAt));
          if (invDay !== state.invDate) return false;
        }
        if (state.invStaff !== "all" && inv.staffName !== state.invStaff) {
          return false;
        }
        return true;
      })
      .sort(function (a, b) { return new Date(b.paidAt) - new Date(a.paidAt); });

    const totalPages = Math.max(1, Math.ceil(filtered.length / INVOICE_PAGE_SIZE));
    if (state.invPage > totalPages) {
      state.invPage = totalPages;
    }

    const tbody = document.getElementById("adminInvoicesTableBody");
    const pagHost = document.getElementById("adminInvoicesPagination");
    const esc = ns.storage.escapeHtml;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Không tìm thấy hóa đơn nào khớp điều kiện tra cứu.</td></tr>`;
      pagHost.innerHTML = "";
      return;
    }

    const start = (state.invPage - 1) * INVOICE_PAGE_SIZE;
    const pageList = filtered.slice(start, start + INVOICE_PAGE_SIZE);

    tbody.innerHTML = pageList
      .map(function (inv) {
        const isTransfer = inv.paymentMethod === "transfer";
        const placeText = inv.orderType === "dine-in" ? inv.tableName : "Mang đi";
        return `
          <tr>
            <td class="ps-3 text-nowrap">
              <div class="fw-bold num-text text-cobalt">${esc(inv.id)}</div>
              <div class="small text-muted num-text">Đơn: ${esc(inv.orderId)}</div>
            </td>
            <td class="num-text text-nowrap">${ns.storage.formatDateTimeVN(inv.paidAt)}</td>
            <td>
              <div class="fw-medium">${esc(inv.customerName || "Khách lẻ")}</div>
              <div class="small text-muted text-nowrap">${esc(placeText)} • <span class="num-text">${(inv.items || []).length} món</span></div>
            </td>
            <td class="text-nowrap">${esc(inv.staffName || "Nhân viên")}</td>
            <td class="text-center text-nowrap">
              <span class="badge rounded-pill ${isTransfer ? "bg-cobalt" : "bg-olive"} fw-medium">
                ${isTransfer ? "Chuyển khoản" : "Tiền mặt"}
              </span>
            </td>
            <td class="text-end text-nowrap num-text text-terracotta fw-bold">${ns.storage.formatCurrency(inv.totalAmount)}</td>
            <td class="pe-3 text-end text-nowrap">
              <div class="d-inline-flex align-items-center gap-1 flex-nowrap">
                <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3" data-admin-view-inv="${esc(inv.id)}">
                  Chi tiết
                </button>
                <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" data-admin-print-inv="${esc(inv.id)}">
                  <i class="bi bi-printer me-1"></i>In lại
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (totalPages <= 1) {
      pagHost.innerHTML = "";
      return;
    }

    let pagHtml = `
      <li class="page-item ${state.invPage === 1 ? "disabled" : ""}">
        <button type="button" class="page-link" data-inv-page="${state.invPage - 1}">Trước</button>
      </li>
    `;
    for (let p = 1; p <= totalPages; p += 1) {
      pagHtml += `
        <li class="page-item ${state.invPage === p ? "active" : ""}">
          <button type="button" class="page-link num-text" data-inv-page="${p}">${p}</button>
        </li>
      `;
    }
    pagHtml += `
      <li class="page-item ${state.invPage === totalPages ? "disabled" : ""}">
        <button type="button" class="page-link" data-inv-page="${state.invPage + 1}">Sau</button>
      </li>
    `;
    pagHost.innerHTML = pagHtml;
  }

  function populateProductCategorySelects() {
    const filterCat = document.getElementById("prodAdminCategory");
    const formCat = document.getElementById("prodFormCategory");
    const esc = ns.storage.escapeHtml;

    if (filterCat && filterCat.options.length <= 1) {
      filterCat.innerHTML =
        `<option value="all">Tất cả danh mục</option>` +
        ns.CATEGORIES.map(function (c) {
          return `<option value="${esc(c)}">${esc(c)}</option>`;
        }).join("");
    }
    if (formCat && formCat.options.length === 0) {
      formCat.innerHTML = ns.CATEGORIES.map(function (c) {
        return `<option value="${esc(c)}">${esc(c)}</option>`;
      }).join("");
    }
  }

  function renderProductsTable() {
    const allProducts = ns.storage.getProducts();
    document.getElementById("adminTotalProductsBadge").textContent = String(allProducts.length);

    const kw = state.prodSearch.trim().toLowerCase();
    const filtered = allProducts.filter(function (p) {
      if (state.prodCategory !== "all" && p.category !== state.prodCategory) return false;
      if (state.prodStatus === "available" && !p.available) return false;
      if (state.prodStatus === "out" && p.available) return false;
      if (kw) {
        const hay = `${p.name} ${p.description} ${p.category}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    const tbody = document.getElementById("adminProductsTableBody");
    const esc = ns.storage.escapeHtml;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Không có món nào khớp bộ lọc hiện tại.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(function (p) {
        return `
          <tr>
            <td class="ps-3">
              <div class="d-flex align-items-center gap-3">
                <img
                  src="${esc(p.image)}"
                  alt="${esc(p.name)}"
                  width="56"
                  height="44"
                  class="rounded-3 object-fit-cover border flex-shrink-0"
                  data-fallback="dish"
                >
                <div>
                  <div class="fw-bold text-cobalt">${esc(p.name)}</div>
                  ${p.featured ? `<span class="badge bg-sand-subtle text-terracotta rounded-pill fw-medium" style="font-size: 0.7rem;">Nổi bật trang chủ</span>` : ""}
                </div>
              </div>
            </td>
            <td class="text-nowrap"><span class="dish-category-tag">${esc(p.category)}</span></td>
            <td class="text-end text-nowrap num-text text-terracotta">${ns.storage.formatCurrency(p.price)}</td>
            <td class="small text-muted">${esc(p.description)}</td>
            <td class="text-center text-nowrap">
              <button
                type="button"
                class="btn btn-sm rounded-pill px-3 ${p.available ? "btn-success" : "btn-outline-danger"}"
                data-toggle-avail="${esc(p.id)}"
                title="Bấm để đổi nhanh trạng thái còn/hết món"
              >
                <i class="bi ${p.available ? "bi-check-circle" : "bi-slash-circle"} me-1"></i>${p.available ? "Còn món" : "Hết món"}
              </button>
            </td>
            <td class="pe-3 text-end text-nowrap">
              <div class="d-inline-flex align-items-center gap-1 flex-nowrap">
                <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3" data-edit-prod="${esc(p.id)}">
                  <i class="bi bi-pencil me-1"></i>Sửa
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3" data-delete-prod="${esc(p.id)}">
                  <i class="bi bi-trash3 me-1"></i>Xóa
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    ns.ui.applyImageFallbacks(tbody);
  }

  function updateModalImagePreview(rawUrl) {
    const img = document.getElementById("prodFormPreviewImg");
    if (!img) return;
    const clean = String(rawUrl || "").trim();
    img.dataset.fallbackBound = "0";
    img.src = clean || "assets/placeholder-dish.svg";
    ns.ui.applyImageFallbacks(img.parentElement);
  }

  function openProductModal(product) {
    const form = document.getElementById("adminProductForm");
    form.classList.remove("was-validated");
    document.getElementById("prodFormName").classList.remove("is-invalid");
    document.getElementById("prodFormPrice").classList.remove("is-invalid");
    document.getElementById("prodFormDesc").classList.remove("is-invalid");

    const titleEl = document.getElementById("adminProductModalLabel");
    if (product) {
      titleEl.textContent = `Cập nhật món: ${product.name}`;
      document.getElementById("prodFormId").value = product.id;
      document.getElementById("prodFormName").value = product.name;
      document.getElementById("prodFormCategory").value = product.category;
      document.getElementById("prodFormPrice").value = String(product.price);
      document.getElementById("prodFormImage").value = product.image === "assets/placeholder-dish.svg" ? "" : product.image;
      document.getElementById("prodFormDesc").value = product.description;
      document.getElementById("prodFormAvailable").checked = Boolean(product.available);
      document.getElementById("prodFormFeatured").checked = Boolean(product.featured);
      updateModalImagePreview(product.image);
    } else {
      titleEl.textContent = "Thêm món mới vào thực đơn";
      document.getElementById("prodFormId").value = "";
      document.getElementById("prodFormName").value = "";
      document.getElementById("prodFormCategory").value = ns.CATEGORIES[0];
      document.getElementById("prodFormPrice").value = "";
      document.getElementById("prodFormImage").value = "";
      document.getElementById("prodFormDesc").value = "";
      document.getElementById("prodFormAvailable").checked = true;
      document.getElementById("prodFormFeatured").checked = false;
      updateModalImagePreview("");
    }

    window.bootstrap.Modal.getOrCreateInstance(document.getElementById("adminProductModal")).show();
  }

  function bindAdminEvents() {
    const revButtons = document.getElementById("revPeriodButtons");
    const customWrap = document.getElementById("revCustomRangeWrap");
    const startInput = document.getElementById("revStartDate");
    const endInput = document.getElementById("revEndDate");

    const now = new Date();
    const tenDaysAgo = new Date();
    tenDaysAgo.setDate(now.getDate() - 10);
    startInput.value = ns.storage.toDateInputValue(tenDaysAgo);
    endInput.value = ns.storage.toDateInputValue(now);
    state.customStart = startInput.value;
    state.customEnd = endInput.value;

    revButtons.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-rev-period]");
      if (!btn) return;
      state.revPeriod = btn.getAttribute("data-rev-period");
      revButtons.querySelectorAll("[data-rev-period]").forEach(function (b) {
        b.className = `btn btn-sm rounded-pill px-3 text-nowrap ${b.getAttribute("data-rev-period") === state.revPeriod ? "btn-primary" : "btn-outline-primary"}`;
      });
      customWrap.classList.toggle("d-none", state.revPeriod !== "custom");
      renderRevenueReport();
    });

    document.getElementById("btnApplyCustomRev").addEventListener("click", function () {
      if (!startInput.value || !endInput.value) {
        ns.ui.showToast("Vui lòng chọn đủ Từ ngày và Đến ngày.", "warning");
        return;
      }
      if (startInput.value > endInput.value) {
        ns.ui.showToast("Ngày bắt đầu không được lớn hơn ngày kết thúc.", "warning");
        return;
      }
      state.customStart = startInput.value;
      state.customEnd = endInput.value;
      renderRevenueReport();
    });

    document.getElementById("invFilterCode").addEventListener("input", function () {
      state.invSearch = this.value;
      state.invPage = 1;
      renderInvoiceHistory();
    });

    document.getElementById("invFilterDate").addEventListener("change", function () {
      state.invDate = this.value;
      state.invPage = 1;
      renderInvoiceHistory();
    });

    document.getElementById("invFilterStaff").addEventListener("change", function () {
      state.invStaff = this.value;
      state.invPage = 1;
      renderInvoiceHistory();
    });

    document.getElementById("btnResetInvoiceFilter").addEventListener("click", function () {
      state.invSearch = "";
      state.invDate = "";
      state.invStaff = "all";
      state.invPage = 1;
      document.getElementById("invFilterCode").value = "";
      document.getElementById("invFilterDate").value = "";
      document.getElementById("invFilterStaff").value = "all";
      renderInvoiceHistory();
    });

    document.getElementById("adminInvoicesPagination").addEventListener("click", function (event) {
      const btn = event.target.closest("[data-inv-page]");
      if (!btn) return;
      const p = parseInt(btn.getAttribute("data-inv-page"), 10);
      if (!Number.isNaN(p) && p >= 1) {
        state.invPage = p;
        renderInvoiceHistory();
      }
    });

    document.getElementById("adminInvoicesTableBody").addEventListener("click", function (event) {
      const viewBtn = event.target.closest("[data-admin-view-inv]");
      if (viewBtn) {
        const inv = ns.storage.getInvoices().find(function (i) { return i.id === viewBtn.getAttribute("data-admin-view-inv"); });
        if (inv) ns.ui.openInvoiceModal(inv);
        return;
      }
      const printBtn = event.target.closest("[data-admin-print-inv]");
      if (printBtn) {
        const inv = ns.storage.getInvoices().find(function (i) { return i.id === printBtn.getAttribute("data-admin-print-inv"); });
        if (inv) ns.ui.printInvoice(inv);
      }
    });

    document.getElementById("prodAdminSearch").addEventListener("input", function () {
      state.prodSearch = this.value;
      renderProductsTable();
    });

    document.getElementById("prodAdminCategory").addEventListener("change", function () {
      state.prodCategory = this.value;
      renderProductsTable();
    });

    document.getElementById("prodAdminStatus").addEventListener("change", function () {
      state.prodStatus = this.value;
      renderProductsTable();
    });

    document.getElementById("btnOpenCreateProduct").addEventListener("click", function () {
      openProductModal(null);
    });

    document.getElementById("prodFormImage").addEventListener("input", function () {
      updateModalImagePreview(this.value);
    });

    document.getElementById("adminProductsTableBody").addEventListener("click", async function (event) {
      const toggleBtn = event.target.closest("[data-toggle-avail]");
      if (toggleBtn) {
        const id = toggleBtn.getAttribute("data-toggle-avail");
        const products = ns.storage.getProducts();
        const target = products.find(function (p) { return p.id === id; });
        if (target) {
          target.available = !target.available;
          ns.storage.saveProducts(products);
          renderProductsTable();
          ns.ui.showToast(`"${target.name}" → ${target.available ? "Đang còn món" : "Tạm hết món"}.`, "primary");
        }
        return;
      }

      const editBtn = event.target.closest("[data-edit-prod]");
      if (editBtn) {
        const prod = ns.storage.getProductById(editBtn.getAttribute("data-edit-prod"));
        if (prod) openProductModal(prod);
        return;
      }

      const delBtn = event.target.closest("[data-delete-prod]");
      if (delBtn) {
        const prod = ns.storage.getProductById(delBtn.getAttribute("data-delete-prod"));
        if (!prod) return;
        const ok = await ns.ui.confirmDialog({
          title: "Xác nhận xóa món",
          message: `Bạn có chắc muốn xóa món "${prod.name}" khỏi thực đơn hiện tại không? (Các hóa đơn cũ đã bán món này vẫn được giữ nguyên số liệu).`,
          confirmText: "Xóa món này",
          confirmClass: "btn-danger"
        });
        if (!ok) return;
        const remaining = ns.storage.getProducts().filter(function (p) { return p.id !== prod.id; });
        ns.storage.saveProducts(remaining);
        renderProductsTable();
        ns.ui.showToast(`Đã xóa món "${prod.name}" khỏi thực đơn.`, "secondary");
      }
    });

    document.getElementById("adminProductForm").addEventListener("submit", function (event) {
      event.preventDefault();
      const id = document.getElementById("prodFormId").value.trim();
      const nameInput = document.getElementById("prodFormName");
      const priceInput = document.getElementById("prodFormPrice");
      const descInput = document.getElementById("prodFormDesc");

      const cleanName = nameInput.value.trim();
      const cleanPrice = Math.round(Number(priceInput.value) || 0);
      const cleanDesc = descInput.value.trim();
      const cleanCat = document.getElementById("prodFormCategory").value;
      const cleanImage = document.getElementById("prodFormImage").value.trim() || "assets/placeholder-dish.svg";
      const available = document.getElementById("prodFormAvailable").checked;
      const featured = document.getElementById("prodFormFeatured").checked;

      let valid = true;
      if (cleanName.length < 2) {
        nameInput.classList.add("is-invalid");
        valid = false;
      } else {
        nameInput.classList.remove("is-invalid");
      }

      if (cleanPrice < 1000) {
        priceInput.classList.add("is-invalid");
        valid = false;
      } else {
        priceInput.classList.remove("is-invalid");
      }

      if (cleanDesc.length < 4) {
        descInput.classList.add("is-invalid");
        valid = false;
      } else {
        descInput.classList.remove("is-invalid");
      }

      if (!valid) {
        return;
      }

      const products = ns.storage.getProducts();
      if (id) {
        const existing = products.find(function (p) { return p.id === id; });
        if (existing) {
          existing.name = cleanName;
          existing.category = cleanCat;
          existing.price = cleanPrice;
          existing.image = cleanImage;
          existing.description = cleanDesc;
          existing.available = available;
          existing.featured = featured;
        }
        ns.storage.saveProducts(products);
        ns.ui.showToast(`Đã cập nhật thông tin món "${cleanName}".`, "success");
      } else {
        products.unshift({
          id: ns.storage.generateId("PRD"),
          name: cleanName,
          category: cleanCat,
          price: cleanPrice,
          description: cleanDesc,
          image: cleanImage,
          available: available,
          featured: featured,
          createdAt: new Date().toISOString()
        });
        ns.storage.saveProducts(products);
        ns.ui.showToast(`Đã thêm món mới "${cleanName}" vào thực đơn!`, "success");
      }

      window.bootstrap.Modal.getOrCreateInstance(document.getElementById("adminProductModal")).hide();
      renderProductsTable();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    populateStaffFilterSelect();
    populateProductCategorySelects();
    renderRevenueReport();
    renderInvoiceHistory();
    renderProductsTable();
    bindAdminEvents();
  });
})(window.Portico);
