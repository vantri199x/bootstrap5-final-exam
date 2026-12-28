(function (ns) {
  const PAGE_SIZE = 8;
  const state = {
    category: "all",
    search: "",
    sort: "default",
    onlyAvailable: false,
    page: 1
  };

  function getFilteredProducts() {
    const keyword = state.search.trim().toLowerCase();
    const list = ns.storage.getProducts().filter(function (item) {
      if (state.category !== "all" && item.category !== state.category) {
        return false;
      }
      if (state.onlyAvailable && !item.available) {
        return false;
      }
      if (keyword) {
        const hay = `${item.name} ${item.description} ${item.category}`.toLowerCase();
        if (!hay.includes(keyword)) {
          return false;
        }
      }
      return true;
    });

    if (state.sort === "price-asc") {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === "price-desc") {
      list.sort(function (a, b) { return b.price - a.price; });
    } else if (state.sort === "name-asc") {
      list.sort(function (a, b) { return a.name.localeCompare(b.name, "vi"); });
    } else {
      list.sort(function (a, b) {
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      });
    }
    return list;
  }

  function renderCategoryPills() {
    const host = document.getElementById("menuCategoryPills");
    if (!host) {
      return;
    }
    const allProducts = ns.storage.getProducts();
    const esc = ns.storage.escapeHtml;
    const tabs = [{ key: "all", label: "Tất cả món", count: allProducts.length }].concat(
      ns.CATEGORIES.map(function (cat) {
        const count = allProducts.filter(function (p) { return p.category === cat; }).length;
        return { key: cat, label: cat, count: count };
      })
    );

    host.innerHTML = tabs
      .map(function (tab) {
        const active = state.category === tab.key ? "active" : "bg-plaster text-dark";
        return `
          <li class="nav-item">
            <button
              type="button"
              class="nav-link rounded-pill px-3 py-2 fw-medium ${active}"
              data-cat-pill="${esc(tab.key)}"
            >
              ${esc(tab.label)}
              <span class="badge rounded-pill ms-1 num-text ${state.category === tab.key ? "bg-white text-cobalt" : "bg-white text-muted"}">${tab.count}</span>
            </button>
          </li>
        `;
      })
      .join("");
  }

  function renderProductsAndPagination() {
    const grid = document.getElementById("menuGridHost");
    const summary = document.getElementById("menuResultSummary");
    const pagination = document.getElementById("menuPaginationHost");
    const resetBtn = document.getElementById("menuResetFilterBtn");
    if (!grid || !pagination) {
      return;
    }

    const filtered = getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.page > totalPages) {
      state.page = totalPages;
    }

    const hasCustomFilter =
      state.category !== "all" ||
      state.search.trim() !== "" ||
      state.sort !== "default" ||
      state.onlyAvailable;
    if (resetBtn) {
      resetBtn.classList.toggle("d-none", !hasCustomFilter);
    }

    if (summary) {
      summary.innerHTML = `Hiển thị <strong class="num-text text-cobalt">${filtered.length}</strong> món phù hợp`;
    }

    const esc = ns.storage.escapeHtml;
    const currentUser = ns.auth.getCurrentUser();
    const role = currentUser ? currentUser.role : "guest";
    const isStaffOnly = role === "staff";

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
            <i class="bi bi-cup-hot display-5 text-terracotta mb-3"></i>
            <h3 class="h5 font-serif fw-bold text-cobalt mb-2">Không tìm thấy món nào khớp bộ lọc</h3>
            <p class="small text-muted mb-3">Bạn thử đổi từ khóa khác hoặc bấm xem lại toàn bộ thực đơn của quán nhé.</p>
            <div>
              <button type="button" class="btn btn-outline-primary rounded-pill px-4" id="emptyResetMenuBtn">Xem lại tất cả món</button>
            </div>
          </div>
        </div>
      `;
      pagination.innerHTML = "";
      const emptyReset = document.getElementById("emptyResetMenuBtn");
      if (emptyReset) {
        emptyReset.addEventListener("click", resetFilters);
      }
      return;
    }

    const startIdx = (state.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    grid.innerHTML = pageItems
      .map(function (product) {
        return `
          <div class="col-sm-6 col-lg-4 col-xl-3">
            <div class="card arch-window-card h-100 shadow-sm p-3">
              <div class="dish-img-wrap mb-3">
                <img src="${esc(product.image)}" alt="${esc(product.name)}" data-fallback="dish">
              </div>
              <div class="card-body p-1 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="dish-category-tag text-nowrap">${esc(product.category)}</span>
                  <span class="num-text text-terracotta text-nowrap">${ns.storage.formatCurrency(product.price)}</span>
                </div>
                <h3 class="h5 font-serif fw-bold text-cobalt mb-2">${esc(product.name)}</h3>
                <p class="small text-muted flex-grow-1 mb-3">${esc(product.description)}</p>
                <div class="d-flex justify-content-between align-items-center pt-2 border-top gap-2">
                  <span class="small text-nowrap ${product.available ? "text-olive fw-medium" : "text-danger fw-medium"}">
                    <i class="bi ${product.available ? "bi-check-circle-fill" : "bi-x-circle-fill"} me-1"></i>${product.available ? "Còn món" : "Tạm hết"}
                  </span>
                  ${
                    isStaffOnly
                      ? `<a href="staff.html" class="btn btn-sm btn-outline-secondary rounded-pill px-3 text-nowrap">Lên đơn POS</a>`
                      : `
                        <div class="btn-group flex-shrink-0">
                          <button
                            type="button"
                            class="btn btn-sm btn-outline-primary rounded-start-pill px-2"
                            data-open-customize="${esc(product.id)}"
                            title="Chọn số lượng và ghi chú"
                            ${product.available ? "" : "disabled"}
                          >
                            <i class="bi bi-sliders"></i>
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm btn-primary rounded-end-pill px-3 text-nowrap"
                            data-quick-add="${esc(product.id)}"
                            ${product.available ? "" : "disabled"}
                          >
                            <i class="bi bi-plus-lg me-1"></i>Chọn
                          </button>
                        </div>
                      `
                  }
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    ns.ui.applyImageFallbacks(grid);

    if (totalPages <= 1) {
      pagination.innerHTML = "";
      return;
    }

    let pagesHtml = `
      <li class="page-item ${state.page === 1 ? "disabled" : ""}">
        <button class="page-link" type="button" data-menu-page="${state.page - 1}">Trước</button>
      </li>
    `;
    for (let p = 1; p <= totalPages; p += 1) {
      pagesHtml += `
        <li class="page-item ${state.page === p ? "active" : ""}">
          <button class="page-link num-text" type="button" data-menu-page="${p}">${p}</button>
        </li>
      `;
    }
    pagesHtml += `
      <li class="page-item ${state.page === totalPages ? "disabled" : ""}">
        <button class="page-link" type="button" data-menu-page="${state.page + 1}">Sau</button>
      </li>
    `;
    pagination.innerHTML = pagesHtml;
  }

  function resetFilters() {
    state.category = "all";
    state.search = "";
    state.sort = "default";
    state.onlyAvailable = false;
    state.page = 1;
    const searchInput = document.getElementById("menuSearchInput");
    const sortSelect = document.getElementById("menuSortSelect");
    const availSwitch = document.getElementById("menuOnlyAvailableSwitch");
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "default";
    if (availSwitch) availSwitch.checked = false;
    renderCategoryPills();
    renderProductsAndPagination();
  }

  function openCustomizeModal(productId) {
    const product = ns.storage.getProductById(productId);
    if (!product || !product.available) {
      return;
    }
    document.getElementById("customProductId").value = product.id;
    const imgEl = document.getElementById("customProductImg");
    imgEl.dataset.fallbackBound = "0";
    imgEl.src = product.image;
    imgEl.alt = product.name;
    ns.ui.applyImageFallbacks(imgEl.parentElement);

    document.getElementById("customProductName").textContent = product.name;
    document.getElementById("customProductPrice").textContent = ns.storage.formatCurrency(product.price);
    document.getElementById("customProductQty").value = "1";
    document.getElementById("customProductNote").value = "";

    const modalEl = document.getElementById("menuCustomizeModal");
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function bindEvents() {
    const pillsHost = document.getElementById("menuCategoryPills");
    const searchInput = document.getElementById("menuSearchInput");
    const sortSelect = document.getElementById("menuSortSelect");
    const availSwitch = document.getElementById("menuOnlyAvailableSwitch");
    const resetBtn = document.getElementById("menuResetFilterBtn");
    const grid = document.getElementById("menuGridHost");
    const pagination = document.getElementById("menuPaginationHost");

    if (pillsHost) {
      pillsHost.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-cat-pill]");
        if (!btn) return;
        state.category = btn.getAttribute("data-cat-pill");
        state.page = 1;
        renderCategoryPills();
        renderProductsAndPagination();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.search = searchInput.value;
        state.page = 1;
        renderProductsAndPagination();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        state.page = 1;
        renderProductsAndPagination();
      });
    }

    if (availSwitch) {
      availSwitch.addEventListener("change", function () {
        state.onlyAvailable = availSwitch.checked;
        state.page = 1;
        renderProductsAndPagination();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetFilters);
    }

    if (grid) {
      grid.addEventListener("click", function (event) {
        const quickBtn = event.target.closest("[data-quick-add]");
        if (quickBtn) {
          const result = ns.storage.addToCart(quickBtn.getAttribute("data-quick-add"), 1, "");
          if (result.ok) {
            ns.ui.showToast(`Đã thêm "${result.product.name}" vào giỏ món.`, "success");
          } else {
            ns.ui.showToast(result.message, "warning");
          }
          return;
        }
        const customBtn = event.target.closest("[data-open-customize]");
        if (customBtn) {
          openCustomizeModal(customBtn.getAttribute("data-open-customize"));
        }
      });
    }

    if (pagination) {
      pagination.addEventListener("click", function (event) {
        const pageBtn = event.target.closest("[data-menu-page]");
        if (!pageBtn) return;
        const nextPage = parseInt(pageBtn.getAttribute("data-menu-page"), 10);
        if (!Number.isNaN(nextPage) && nextPage >= 1) {
          state.page = nextPage;
          renderProductsAndPagination();
          window.scrollTo({ top: 180, behavior: "smooth" });
        }
      });
    }

    const minusBtn = document.getElementById("customQtyMinusBtn");
    const plusBtn = document.getElementById("customQtyPlusBtn");
    const qtyInput = document.getElementById("customProductQty");
    const noteInput = document.getElementById("customProductNote");
    const chipsHost = document.getElementById("quickNoteChips");
    const customForm = document.getElementById("menuCustomizeForm");

    if (minusBtn && qtyInput) {
      minusBtn.addEventListener("click", function () {
        qtyInput.value = String(Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1));
      });
    }
    if (plusBtn && qtyInput) {
      plusBtn.addEventListener("click", function () {
        qtyInput.value = String(Math.min(50, (parseInt(qtyInput.value, 10) || 1) + 1));
      });
    }
    if (chipsHost && noteInput) {
      chipsHost.addEventListener("click", function (event) {
        const chip = event.target.closest("[data-note-chip]");
        if (!chip) return;
        const text = chip.getAttribute("data-note-chip");
        const current = noteInput.value.trim();
        if (!current) {
          noteInput.value = text;
        } else if (!current.toLowerCase().includes(text.toLowerCase())) {
          noteInput.value = `${current}, ${text}`;
        }
      });
    }
    if (customForm) {
      customForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const productId = document.getElementById("customProductId").value;
        const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
        const note = noteInput.value.trim();
        const result = ns.storage.addToCart(productId, qty, note);
        const modalEl = document.getElementById("menuCustomizeModal");
        window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        if (result.ok) {
          ns.ui.showToast(`Đã thêm ${qty} × "${result.product.name}" vào giỏ món.`, "success");
        } else {
          ns.ui.showToast(result.message, "warning");
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderCategoryPills();
    renderProductsAndPagination();
    bindEvents();
  });
})(window.Portico);
