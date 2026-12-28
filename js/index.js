(function (ns) {
  const SPACE_GALLERY = [
    {
      area: "Hiên Vòm Ngoài Trời",
      subtitle: "Thoáng gió & nắng sáng",
      description: "Dãy bàn sát hiên vòm trắng nhìn thẳng ra hàng cây trước quán. Ngồi tầm 7–10 giờ sáng uống ly cà phê nóng, hóng gió trời rất thích.",
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
      badge: "Bàn 2 – 4 người"
    },
    {
      area: "Sảnh Cột Đá Cổ Điển",
      subtitle: "Máy lạnh yên tĩnh",
      description: "Không gian trong nhà mát mẻ, bàn rộng và có sẵn ổ điện ở từng góc. Nhạc mở nhẹ vừa đủ, hợp cho ngày bạn cần ngồi làm việc lâu.",
      image: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=800&q=80",
      badge: "Bàn 4 – 8 người"
    },
    {
      area: "Vườn Ô Liu Tầng Thượng",
      subtitle: "Gió chiều & đèn vàng ấm",
      description: "Sân thượng nhiều cây ô liu và chậu đất nung, mát nhất từ sau 4 giờ chiều. Rất hợp để hẹn nhóm bạn ngồi trò chuyện tối cuối tuần.",
      image: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=800&q=80",
      badge: "Bàn 2 – 10 người"
    }
  ];

  function renderHeroStats() {
    const products = ns.storage.getProducts();
    const tables = ns.storage.getTables();
    const dishEl = document.getElementById("statDishCount");
    const tableEl = document.getElementById("statTableCount");
    if (dishEl) {
      dishEl.textContent = String(products.length);
    }
    if (tableEl) {
      tableEl.textContent = String(tables.length);
    }
  }

  function renderFeaturedProducts() {
    const host = document.getElementById("featuredProductsGrid");
    if (!host) {
      return;
    }
    const esc = ns.storage.escapeHtml;
    const products = ns.storage.getProducts();
    const featured = products.filter(function (item) {
      return item.featured;
    }).slice(0, 6);

    const currentUser = ns.auth.getCurrentUser();
    const role = currentUser ? currentUser.role : "guest";
    const showOrderAction = role !== "staff";

    host.innerHTML = featured
      .map(function (product) {
        return `
          <div class="col-md-6 col-lg-4">
            <div class="card arch-window-card h-100 shadow-sm p-3">
              <div class="dish-img-wrap mb-3">
                <img
                  src="${esc(product.image)}"
                  alt="${esc(product.name)}"
                  data-fallback="dish"
                >
              </div>
              <div class="card-body p-1 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="dish-category-tag">${esc(product.category)}</span>
                  <span class="num-text text-terracotta fs-6">${ns.storage.formatCurrency(product.price)}</span>
                </div>
                <h5 class="card-title font-serif fw-bold text-cobalt mb-2">${esc(product.name)}</h5>
                <p class="card-text small text-muted flex-grow-1 mb-3">${esc(product.description)}</p>
                <div class="d-flex justify-content-between align-items-center pt-2 border-top">
                  <span class="small ${product.available ? "text-olive fw-medium" : "text-danger fw-medium"}">
                    <i class="bi ${product.available ? "bi-check-circle-fill" : "bi-x-circle-fill"} me-1"></i>
                    ${product.available ? "Còn món" : "Tạm hết"}
                  </span>
                  ${
                    showOrderAction
                      ? `
                        <button
                          type="button"
                          class="btn btn-sm btn-outline-primary rounded-pill px-3"
                          data-add-featured="${esc(product.id)}"
                          ${product.available ? "" : "disabled"}
                        >
                          <i class="bi bi-plus-circle me-1"></i>Chọn món
                        </button>
                      `
                      : `<a href="staff.html" class="btn btn-sm btn-outline-secondary rounded-pill px-3">Mở quầy POS</a>`
                  }
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    ns.ui.applyImageFallbacks(host);

    host.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-add-featured]");
      if (!btn) {
        return;
      }
      const productId = btn.getAttribute("data-add-featured");
      const result = ns.storage.addToCart(productId, 1, "");
      if (result.ok) {
        ns.ui.showToast(`Đã thêm "${result.product.name}" vào giỏ.`, "success");
      } else {
        ns.ui.showToast(result.message, "warning");
      }
    });
  }

  function renderSpaces() {
    const host = document.getElementById("cafeSpacesGrid");
    if (!host) {
      return;
    }
    const esc = ns.storage.escapeHtml;
    const tables = ns.storage.getTables();

    host.innerHTML = SPACE_GALLERY.map(function (space) {
      const areaTables = tables.filter(function (t) {
        return t.area === space.area;
      });
      const freeCount = areaTables.filter(function (t) {
        return ns.storage.computeTableLiveStatus(t).code === "available";
      }).length;

      return `
        <div class="col-lg-4">
          <div class="card arch-window-card h-100 p-3 shadow-sm">
            <div class="arch-img-wrap mb-3">
              <img
                src="${esc(space.image)}"
                alt="${esc(space.area)}"
                data-fallback="space"
              >
            </div>
            <div class="card-body p-1 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-sand-subtle text-cobalt rounded-pill px-3 py-2 fw-medium">${esc(space.badge)}</span>
                <span class="small fw-semibold text-olive num-text">
                  <i class="bi bi-circle-fill me-1" style="font-size: 0.5rem;"></i>Còn ${freeCount}/${areaTables.length} bàn trống
                </span>
              </div>
              <h4 class="font-serif fw-bold text-cobalt mb-1">${esc(space.area)}</h4>
              <div class="small text-terracotta fw-semibold mb-2">${esc(space.subtitle)}</div>
              <p class="small text-muted flex-grow-1 mb-3">${esc(space.description)}</p>
              <a href="booking.html" class="btn btn-outline-primary rounded-pill w-100">
                <i class="bi bi-calendar-plus me-1"></i>Đặt bàn khu này
              </a>
            </div>
          </div>
        </div>
      `;
    }).join("");

    ns.ui.applyImageFallbacks(host);
  }

  function bindContactForm() {
    const form = document.getElementById("quickContactForm");
    if (!form) {
      return;
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }
      const sender = document.getElementById("contactName").value.trim();
      form.reset();
      form.classList.remove("was-validated");
      ns.ui.showToast(`Cảm ơn ${sender}, quán đã nhận được tin nhắn và sẽ liên hệ lại sớm nhé!`, "success");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderHeroStats();
    renderFeaturedProducts();
    renderSpaces();
    bindContactForm();
  });
})(window.Portico);
