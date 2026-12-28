(function (ns) {
  const SPACE_GALLERY = [
    {
      roman: "KHU I",
      area: "Hiên Vòm Ngoài Trời",
      subtitle: "Thoáng gió & nắng sáng",
      description: "Dãy bàn sát hiên vòm trắng nhìn thẳng ra hàng cây trước quán. Ngồi tầm 7–10 giờ sáng uống ly cà phê nóng, hóng gió trời rất thích.",
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
      badge: "Bàn 2 – 4 người"
    },
    {
      roman: "KHU II",
      area: "Sảnh Cột Đá Cổ Điển",
      subtitle: "Máy lạnh yên tĩnh",
      description: "Không gian trong nhà mát mẻ, bàn rộng và có sẵn ổ điện ở từng góc. Nhạc mở nhẹ vừa đủ, hợp cho ngày bạn cần ngồi làm việc lâu.",
      image: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=800&q=80",
      badge: "Bàn 4 – 8 người"
    },
    {
      roman: "KHU III",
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
    if (dishEl) dishEl.textContent = String(products.length);
    if (tableEl) tableEl.textContent = String(tables.length);
  }

  function renderFeaturedProducts() {
    const host = document.getElementById("featuredProductsGrid");
    if (!host) return;
    const esc = ns.storage.escapeHtml;
    const products = ns.storage.getProducts();
    const featured = products.filter(function (item) { return item.featured; }).slice(0, 6);
    const currentUser = ns.auth.getCurrentUser();
    const role = currentUser ? currentUser.role : "guest";
    const showOrderAction = role !== "staff";

    host.innerHTML = featured
      .map(function (product) {
        return `
          <div class="col-md-6 col-lg-4">
            <div class="card arch-window-card h-100 shadow-sm p-3">
              <div class="dish-img-wrap mb-3">
                <img src="${esc(product.image)}" alt="${esc(product.name)}" data-fallback="dish">
              </div>
              <div class="card-body p-1 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="dish-category-tag text-nowrap">${esc(product.category)}</span>
                  <span class="num-text text-terracotta fs-6 text-nowrap">${ns.storage.formatCurrency(product.price)}</span>
                </div>
                <h5 class="card-title font-serif fw-bold text-cobalt mb-2">${esc(product.name)}</h5>
                <p class="card-text small text-muted flex-grow-1 mb-3">${esc(product.description)}</p>
                <div class="d-flex justify-content-between align-items-center pt-2 border-top gap-2">
                  <span class="small text-nowrap ${product.available ? "text-olive fw-medium" : "text-danger fw-medium"}">
                    <i class="bi ${product.available ? "bi-check-circle-fill" : "bi-x-circle-fill"} me-1"></i>${product.available ? "Còn món" : "Tạm hết"}
                  </span>
                  ${
                    showOrderAction
                      ? `
                        <button
                          type="button"
                          class="btn btn-sm btn-outline-primary rounded-pill px-3 text-nowrap"
                          data-add-featured="${esc(product.id)}"
                          ${product.available ? "" : "disabled"}
                        >
                          <i class="bi bi-plus-circle me-1"></i>Chọn món
                        </button>
                      `
                      : `<a href="staff.html" class="btn btn-sm btn-outline-secondary rounded-pill px-3 text-nowrap">Mở quầy POS</a>`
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
      if (!btn) return;
      const productId = btn.getAttribute("data-add-featured");
      const result = ns.storage.addToCart(productId, 1, "");
      if (result.ok) {
        ns.ui.flashButtonSuccess(btn, "Đã chọn");
        ns.ui.showToast(`Đã thêm "${result.product.name}" vào giỏ.`, "success");
      } else {
        ns.ui.showToast(result.message, "warning");
      }
    });
  }

  function renderSpaces() {
    const host = document.getElementById("cafeSpacesGrid");
    if (!host) return;
    const esc = ns.storage.escapeHtml;
    const tables = ns.storage.getTables();

    host.innerHTML = SPACE_GALLERY.map(function (space) {
      const areaTables = tables.filter(function (t) { return t.area === space.area; });
      const freeCount = areaTables.filter(function (t) {
        return ns.storage.computeTableLiveStatus(t).code === "available";
      }).length;

      return `
        <div class="col-md-6 col-lg-4">
          <div class="card arch-window-card h-100 p-3 shadow-sm">
            <div class="arch-img-wrap mb-3">
              <img src="${esc(space.image)}" alt="${esc(space.area)}" data-fallback="space">
            </div>
            <div class="card-body p-1 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <span class="badge bg-sand-subtle text-cobalt rounded-pill px-3 py-2 fw-medium text-nowrap">
                  <span class="roman-numeral me-1 text-terracotta">${esc(space.roman)}</span>· ${esc(space.badge)}
                </span>
                <span class="small fw-semibold text-olive num-text text-nowrap">
                  <i class="bi bi-circle-fill me-1" style="font-size: 0.5rem;"></i>Còn ${freeCount}/${areaTables.length} bàn
                </span>
              </div>
              <h4 class="font-serif fw-bold text-cobalt mb-1">${esc(space.area)}</h4>
              <div class="small text-terracotta fw-semibold mb-2">${esc(space.subtitle)}</div>
              <p class="small text-muted flex-grow-1 mb-3">${esc(space.description)}</p>
              <a href="booking.html" class="btn btn-outline-primary rounded-pill w-100 text-nowrap">
                <i class="bi bi-calendar-plus me-1"></i>Đặt bàn khu này
              </a>
            </div>
          </div>
        </div>
      `;
    }).join("");

    ns.ui.applyImageFallbacks(host);
  }

  const HOME_FEEDBACK_PAGE_SIZE = 3;
  let homeFeedbackPage = 1;

  function renderPublicFeedbacks() {
    const grid = document.getElementById("publicFeedbacksGrid");
    const avgScoreEl = document.getElementById("feedbackAvgScore");
    const avgStarsEl = document.getElementById("feedbackAvgStars");
    const countEl = document.getElementById("feedbackTotalCount");
    const pagHost = document.getElementById("publicFeedbacksPagination");
    const infoEl = document.getElementById("publicFeedbacksPageInfo");
    if (!grid) return;

    const visibleList = ns.storage.getFeedbacks().filter(function (f) {
      return f.visible !== false;
    });
    const total = visibleList.length;
    const avg = total > 0
      ? visibleList.reduce(function (sum, f) { return sum + (Number(f.rating) || 5); }, 0) / total
      : 5;

    if (avgScoreEl) avgScoreEl.textContent = avg.toFixed(1);
    if (avgStarsEl) avgStarsEl.innerHTML = ns.ui.renderStarsHtml(Math.round(avg));
    if (countEl) countEl.textContent = String(total);

    if (!visibleList.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="card border-0 shadow-sm rounded-4 p-4 text-center text-muted small">
            Hãy là vị khách đầu tiên để lại cảm nhận cho Caffè Portico ở biểu mẫu bên dưới nhé!
          </div>
        </div>
      `;
      if (infoEl) infoEl.textContent = "";
      if (pagHost) pagHost.innerHTML = "";
      return;
    }

    const sliced = ns.ui.paginateSlice(visibleList, homeFeedbackPage, HOME_FEEDBACK_PAGE_SIZE);
    homeFeedbackPage = sliced.currentPage;

    if (infoEl) {
      infoEl.innerHTML = `Hiển thị cảm nhận <strong class="num-text text-cobalt">${sliced.fromItem}–${sliced.toItem}</strong> / <strong class="num-text text-cobalt">${sliced.totalItems}</strong>`;
    }
    if (pagHost) {
      pagHost.innerHTML = ns.ui.buildPaginationHtml(sliced.currentPage, sliced.totalPages, "data-home-fb-page");
    }

    const esc = ns.storage.escapeHtml;
    grid.innerHTML = sliced.pageItems.map(function (fb) {
      return `
        <div class="col-md-6 col-lg-4">
          <div class="feedback-quote-card h-100 p-4 shadow-sm d-flex flex-column">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div>
                <div class="mb-1">${ns.ui.renderStarsHtml(fb.rating)}</div>
                <span class="dish-category-tag">${esc(fb.topic || "Cảm nhận")}</span>
              </div>
              <span class="feedback-quote-mark" aria-hidden="true">“</span>
            </div>
            <p class="small text-dark mb-3 flex-grow-1">${esc(fb.content)}</p>
            ${
              fb.replyText
                ? `
                  <div class="p-2 px-3 rounded-3 bg-plaster border-start border-3 border-primary small mb-3">
                    <div class="fw-semibold text-cobalt" style="font-size: 0.76rem;">
                      <i class="bi bi-reply-fill me-1"></i>Phản hồi từ Caffè Portico:
                    </div>
                    <div class="text-muted" style="font-size: 0.8rem;">${esc(fb.replyText)}</div>
                  </div>
                `
                : ""
            }
            <div class="d-flex justify-content-between align-items-center pt-2 border-top small">
              <strong class="text-cobalt">${esc(fb.senderName)}</strong>
              <span class="text-muted num-text">${ns.storage.formatDateVN(fb.createdAt)}</span>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  function bindFeedbackForm() {
    const form = document.getElementById("quickContactForm");
    const starPicker = document.getElementById("homeStarPicker");
    const ratingInput = document.getElementById("contactRating");
    const nameInput = document.getElementById("contactName");
    const phoneInput = document.getElementById("contactPhone");
    const msgInput = document.getElementById("contactMessage");
    if (!form) return;

    const currentUser = ns.auth.getCurrentUser();
    if (currentUser) {
      if (nameInput && !nameInput.value) nameInput.value = currentUser.fullName || "";
      if (phoneInput && !phoneInput.value) phoneInput.value = currentUser.phone || "";
    }

    if (starPicker && ratingInput) {
      starPicker.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-home-star]");
        if (!btn) return;
        const val = parseInt(btn.getAttribute("data-home-star"), 10) || 5;
        ratingInput.value = String(val);
        starPicker.querySelectorAll("[data-home-star]").forEach(function (b) {
          const s = parseInt(b.getAttribute("data-home-star"), 10);
          b.classList.toggle("active", s <= val);
        });
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const nameVal = nameInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const msgVal = msgInput.value.trim();

      let hasErr = false;
      if (nameVal.length < 2) {
        nameInput.classList.add("is-invalid");
        hasErr = true;
      } else {
        nameInput.classList.remove("is-invalid");
      }

      if (phoneVal && !/^0\d{9,10}$/.test(phoneVal)) {
        phoneInput.classList.add("is-invalid");
        hasErr = true;
      } else {
        phoneInput.classList.remove("is-invalid");
      }

      if (msgVal.length < 6) {
        msgInput.classList.add("is-invalid");
        hasErr = true;
      } else {
        msgInput.classList.remove("is-invalid");
      }

      if (hasErr) {
        return;
      }

      const activeUser = ns.auth.getCurrentUser();
      const res = ns.storage.addFeedback({
        userId: activeUser ? activeUser.userId : "",
        senderName: nameVal,
        phone: phoneVal,
        topic: document.getElementById("contactTopic").value,
        rating: ratingInput ? ratingInput.value : 5,
        content: msgVal
      });

      if (!res.ok) {
        ns.ui.showToast(res.message, "warning");
        return;
      }

      msgInput.value = "";
      if (!activeUser) {
        nameInput.value = "";
        phoneInput.value = "";
      }
      if (ratingInput && starPicker) {
        ratingInput.value = "5";
        starPicker.querySelectorAll("[data-home-star]").forEach(function (b) { b.classList.add("active"); });
      }
      homeFeedbackPage = 1;
      renderPublicFeedbacks();
      ns.ui.showToast(`Cảm ơn ${nameVal}! Phản hồi của bạn đã được đăng lên trang quán.`, "success");
    });

    const fbPagHost = document.getElementById("publicFeedbacksPagination");
    if (fbPagHost) {
      fbPagHost.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-home-fb-page]");
        if (!btn) return;
        const p = parseInt(btn.getAttribute("data-home-fb-page"), 10);
        if (!Number.isNaN(p) && p >= 1) {
          homeFeedbackPage = p;
          renderPublicFeedbacks();
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderHeroStats();
    renderFeaturedProducts();
    renderSpaces();
    renderPublicFeedbacks();
    bindFeedbackForm();
  });
})(window.Portico);
