window.Portico = window.Portico || {};

(function (ns) {
  const KEYS = {
    SEEDED: "portico_seeded_v1",
    USERS: "portico_users",
    PRODUCTS: "portico_products",
    TABLES: "portico_tables",
    CARTS: "portico_carts",
    BOOKINGS: "portico_bookings",
    ORDERS: "portico_orders",
    INVOICES: "portico_invoices",
    FEEDBACKS: "portico_feedbacks",
    SESSION: "portico_session",
    FLASH: "portico_flash"
  };

  const CATEGORIES = [
    "Cà phê Cổ điển",
    "Trà & Thảo mộc",
    "Đá xay & Nước ép",
    "Bánh ngọt Âu"
  ];

  const AREAS = [
    "Hiên Vòm Ngoài Trời",
    "Sảnh Cột Đá Cổ Điển",
    "Vườn Ô Liu Tầng Thượng"
  ];

  const ORDER_STATUS_META = {
    pending: { label: "Chờ xác nhận", badge: "warning text-dark", next: "preparing", nextLabel: "Nhận pha chế" },
    preparing: { label: "Đang pha chế", badge: "primary", next: "served", nextLabel: "Báo đã phục vụ" },
    served: { label: "Đã phục vụ", badge: "info text-dark", next: "paid", nextLabel: "Thanh toán" },
    paid: { label: "Đã thanh toán", badge: "success", next: null, nextLabel: "" },
    cancelled: { label: "Đã hủy", badge: "secondary", next: null, nextLabel: "" }
  };

  const BOOKING_STATUS_META = {
    pending: { label: "Chờ xác nhận", badge: "warning text-dark" },
    confirmed: { label: "Đã xác nhận", badge: "primary" },
    seated: { label: "Đang nhận bàn", badge: "success" },
    completed: { label: "Hoàn tất", badge: "secondary" },
    cancelled: { label: "Đã hủy", badge: "danger" }
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(num) {
    return String(num).padStart(2, "0");
  }

  function formatCurrency(amount) {
    const rounded = Math.round(Number(amount) || 0);
    return new Intl.NumberFormat("vi-VN").format(rounded) + " ₫";
  }

  function formatDateVN(input) {
    if (!input) {
      return "";
    }
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
  }

  function formatDateTimeVN(input) {
    if (!input) {
      return "";
    }
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    return `${formatDateVN(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function toDateInputValue(input) {
    const date = input instanceof Date ? input : new Date(input || Date.now());
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function toTimeInputValue(input) {
    const date = input instanceof Date ? input : new Date(input || Date.now());
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function parseDateAndTime(dateStr, timeStr) {
    const parts = String(dateStr || "").split("-").map(Number);
    const timeParts = String(timeStr || "00:00").split(":").map(Number);
    if (parts.length !== 3 || timeParts.length < 2) {
      return new Date(NaN);
    }
    return new Date(parts[0], parts[1] - 1, parts[2], timeParts[0], timeParts[1], 0, 0);
  }

  function generateId(prefix) {
    const now = new Date();
    const stamp = `${String(now.getFullYear()).slice(-2)}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${stamp}-${rand}`;
  }

  function getLocal(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function setLocal(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getSession(key, fallback) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function setSession(key, value) {
    sessionStorage.setItem(key, JSON.stringify(value));
  }

  function removeSession(key) {
    sessionStorage.removeItem(key);
  }

  function getUsers() {
    return getLocal(KEYS.USERS, []);
  }

  function saveUsers(users) {
    setLocal(KEYS.USERS, users);
  }

  function getProducts() {
    return getLocal(KEYS.PRODUCTS, []);
  }

  function saveProducts(products) {
    setLocal(KEYS.PRODUCTS, products);
  }

  function getProductById(productId) {
    return getProducts().find(function (item) {
      return item.id === productId;
    }) || null;
  }

  function getTables() {
    return getLocal(KEYS.TABLES, []);
  }

  function saveTables(tables) {
    setLocal(KEYS.TABLES, tables);
  }

  function getTableById(tableId) {
    return getTables().find(function (table) {
      return table.id === tableId;
    }) || null;
  }

  function getBookings() {
    return getLocal(KEYS.BOOKINGS, []);
  }

  function saveBookings(bookings) {
    setLocal(KEYS.BOOKINGS, bookings);
  }

  function getOrders() {
    return getLocal(KEYS.ORDERS, []);
  }

  function saveOrders(orders) {
    setLocal(KEYS.ORDERS, orders);
  }

  function getInvoices() {
    return getLocal(KEYS.INVOICES, []);
  }

  function saveInvoices(invoices) {
    setLocal(KEYS.INVOICES, invoices);
  }

  function getFeedbacks() {
    return getLocal(KEYS.FEEDBACKS, []);
  }

  function saveFeedbacks(feedbacks) {
    setLocal(KEYS.FEEDBACKS, feedbacks);
  }

  function addFeedback(payload) {
    const senderName = String(payload.senderName || "").trim();
    const phone = String(payload.phone || "").trim();
    const topic = String(payload.topic || "Đồ uống").trim();
    const content = String(payload.content || "").trim();
    const rating = Math.min(5, Math.max(1, parseInt(payload.rating, 10) || 5));

    if (senderName.length < 2) {
      return { ok: false, message: "Vui lòng nhập tên của bạn (ít nhất 2 ký tự)." };
    }
    if (phone && !/^0\d{9,10}$/.test(phone)) {
      return { ok: false, message: "Số điện thoại gồm 10–11 chữ số và bắt đầu bằng số 0." };
    }
    if (content.length < 6) {
      return { ok: false, message: "Nội dung chia sẻ cần ít nhất 6 ký tự." };
    }

    const entry = {
      id: generateId("FB"),
      userId: String(payload.userId || ""),
      orderId: String(payload.orderId || ""),
      senderName: senderName,
      phone: phone,
      topic: topic,
      rating: rating,
      content: content,
      visible: true,
      replyText: "",
      repliedBy: "",
      repliedAt: "",
      createdAt: new Date().toISOString()
    };

    const list = getFeedbacks();
    list.unshift(entry);
    saveFeedbacks(list);
    return { ok: true, feedback: entry };
  }

  function getActiveCartOwnerKey() {
    const session = getSession(KEYS.SESSION, null);
    return session && session.userId ? session.userId : "guest";
  }

  function getAllCarts() {
    return getLocal(KEYS.CARTS, {});
  }

  function getCart(ownerKey) {
    const targetKey = ownerKey || getActiveCartOwnerKey();
    const all = getAllCarts();
    return Array.isArray(all[targetKey]) ? all[targetKey] : [];
  }

  function saveCart(items, ownerKey) {
    const targetKey = ownerKey || getActiveCartOwnerKey();
    const all = getAllCarts();
    all[targetKey] = items;
    setLocal(KEYS.CARTS, all);
    window.dispatchEvent(new CustomEvent("portico:cart-updated"));
  }

  function getCartDetailed(ownerKey) {
    const cart = getCart(ownerKey);
    const products = getProducts();
    return cart
      .map(function (entry) {
        const product = products.find(function (p) {
          return p.id === entry.productId;
        });
        if (!product) {
          return null;
        }
        const qty = Math.max(1, Number(entry.quantity) || 1);
        return {
          itemKey: entry.itemKey,
          productId: product.id,
          productName: product.name,
          category: product.category,
          unitPrice: Number(product.price) || 0,
          image: product.image,
          available: Boolean(product.available),
          quantity: qty,
          note: String(entry.note || ""),
          lineTotal: (Number(product.price) || 0) * qty
        };
      })
      .filter(Boolean);
  }

  function getCartCount(ownerKey) {
    return getCartDetailed(ownerKey).reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }

  function getCartSubtotal(ownerKey) {
    return getCartDetailed(ownerKey).reduce(function (sum, item) {
      return sum + item.lineTotal;
    }, 0);
  }

  function addToCart(productId, quantity, note) {
    const product = getProductById(productId);
    if (!product) {
      return { ok: false, message: "Không tìm thấy món trong thực đơn." };
    }
    if (!product.available) {
      return { ok: false, message: "Món này hiện đã tạm hết, vui lòng chọn món khác." };
    }
    const cleanNote = String(note || "").trim();
    const addQty = Math.max(1, parseInt(quantity, 10) || 1);
    const cart = getCart();
    const existing = cart.find(function (item) {
      return item.productId === productId && String(item.note || "").trim() === cleanNote;
    });
    if (existing) {
      existing.quantity = Math.min(99, (Number(existing.quantity) || 1) + addQty);
    } else {
      cart.push({
        itemKey: generateId("CI"),
        productId: productId,
        quantity: Math.min(99, addQty),
        note: cleanNote
      });
    }
    saveCart(cart);
    return { ok: true, product: product };
  }

  function updateCartItem(itemKey, quantity, note) {
    const cart = getCart();
    const index = cart.findIndex(function (item) {
      return item.itemKey === itemKey;
    });
    if (index === -1) {
      return;
    }
    const parsedQty = parseInt(quantity, 10);
    if (parsedQty <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = Math.min(99, parsedQty || 1);
      if (typeof note === "string") {
        cart[index].note = note.trim();
      }
    }
    saveCart(cart);
  }

  function removeCartItem(itemKey) {
    const filtered = getCart().filter(function (item) {
      return item.itemKey !== itemKey;
    });
    saveCart(filtered);
  }

  function clearCart(ownerKey) {
    saveCart([], ownerKey);
  }

  function mergeGuestCartToUser(userId) {
    if (!userId) {
      return;
    }
    const guestItems = getCart("guest");
    if (!guestItems.length) {
      return;
    }
    const userItems = getCart(userId);
    guestItems.forEach(function (gItem) {
      const match = userItems.find(function (uItem) {
        return uItem.productId === gItem.productId && String(uItem.note || "").trim() === String(gItem.note || "").trim();
      });
      if (match) {
        match.quantity = Math.min(99, (Number(match.quantity) || 1) + (Number(gItem.quantity) || 1));
      } else {
        userItems.push({
          itemKey: generateId("CI"),
          productId: gItem.productId,
          quantity: Number(gItem.quantity) || 1,
          note: String(gItem.note || "").trim()
        });
      }
    });
    const all = getAllCarts();
    all[userId] = userItems;
    all.guest = [];
    setLocal(KEYS.CARTS, all);
  }

  function isTableBookedInWindow(tableId, targetDateObj, excludeBookingId) {
    const targetMs = targetDateObj.getTime();
    if (Number.isNaN(targetMs)) {
      return false;
    }
    const twoHoursMs = 2 * 60 * 60 * 1000;
    const bookings = getBookings();
    const conflictBooking = bookings.find(function (booking) {
      if (booking.tableId !== tableId) {
        return false;
      }
      if (excludeBookingId && booking.id === excludeBookingId) {
        return false;
      }
      if (booking.status === "cancelled" || booking.status === "completed") {
        return false;
      }
      const existingDate = parseDateAndTime(booking.date, booking.time);
      const diff = Math.abs(existingDate.getTime() - targetMs);
      return diff < twoHoursMs;
    });
    return conflictBooking || null;
  }

  function computeTableLiveStatus(table, refDate) {
    const now = refDate instanceof Date ? refDate : new Date();
    const activeOrders = getOrders().filter(function (order) {
      return (
        order.orderType === "dine-in" &&
        order.tableId === table.id &&
        ["pending", "preparing", "served"].includes(order.status)
      );
    });
    if (activeOrders.length > 0 || table.manualStatus === "occupied") {
      return {
        code: "occupied",
        label: "Đang phục vụ",
        badgeClass: "bg-terracotta text-white",
        activeOrder: activeOrders[0] || null,
        activeBooking: null
      };
    }

    const twoHoursMs = 2 * 60 * 60 * 1000;
    const activeBookings = getBookings().filter(function (booking) {
      if (booking.tableId !== table.id) {
        return false;
      }
      if (booking.status === "seated") {
        return true;
      }
      if (!["pending", "confirmed"].includes(booking.status)) {
        return false;
      }
      const bookingTime = parseDateAndTime(booking.date, booking.time);
      return Math.abs(bookingTime.getTime() - now.getTime()) <= twoHoursMs;
    });

    if (activeBookings.some(function (b) { return b.status === "seated"; })) {
      return {
        code: "occupied",
        label: "Đang phục vụ",
        badgeClass: "bg-terracotta text-white",
        activeOrder: null,
        activeBooking: activeBookings[0]
      };
    }

    if (activeBookings.length > 0 || table.manualStatus === "reserved") {
      return {
        code: "reserved",
        label: "Đã đặt",
        badgeClass: "bg-warning text-dark",
        activeOrder: null,
        activeBooking: activeBookings[0] || null
      };
    }

    return {
      code: "available",
      label: "Trống",
      badgeClass: "bg-olive text-white",
      activeOrder: null,
      activeBooking: null
    };
  }

  ns.KEYS = KEYS;
  ns.CATEGORIES = CATEGORIES;
  ns.AREAS = AREAS;
  ns.ORDER_STATUS_META = ORDER_STATUS_META;
  ns.BOOKING_STATUS_META = BOOKING_STATUS_META;
  ns.storage = {
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency,
    formatDateVN: formatDateVN,
    formatDateTimeVN: formatDateTimeVN,
    toDateInputValue: toDateInputValue,
    toTimeInputValue: toTimeInputValue,
    parseDateAndTime: parseDateAndTime,
    generateId: generateId,
    getLocal: getLocal,
    setLocal: setLocal,
    getSession: getSession,
    setSession: setSession,
    removeSession: removeSession,
    getUsers: getUsers,
    saveUsers: saveUsers,
    getProducts: getProducts,
    saveProducts: saveProducts,
    getProductById: getProductById,
    getTables: getTables,
    saveTables: saveTables,
    getTableById: getTableById,
    getBookings: getBookings,
    saveBookings: saveBookings,
    getOrders: getOrders,
    saveOrders: saveOrders,
    getInvoices: getInvoices,
    saveInvoices: saveInvoices,
    getFeedbacks: getFeedbacks,
    saveFeedbacks: saveFeedbacks,
    addFeedback: addFeedback,
    getCart: getCart,
    saveCart: saveCart,
    getCartDetailed: getCartDetailed,
    getCartCount: getCartCount,
    getCartSubtotal: getCartSubtotal,
    addToCart: addToCart,
    updateCartItem: updateCartItem,
    removeCartItem: removeCartItem,
    clearCart: clearCart,
    mergeGuestCartToUser: mergeGuestCartToUser,
    isTableBookedInWindow: isTableBookedInWindow,
    computeTableLiveStatus: computeTableLiveStatus
  };
})(window.Portico);
