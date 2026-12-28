window.Portico = window.Portico || {};

(function (ns) {
  function daysAgoISO(daysAgo, hour, minute) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  }

  function buildInitialUsers() {
    const createdAt = daysAgoISO(45, 9, 0);
    return [
      {
        id: "USR-ADMIN",
        fullName: "Nguyễn Minh Quân",
        username: "admin",
        phone: "0901234567",
        email: "admin@caffeportico.vn",
        password: "Admin@123",
        role: "admin",
        createdAt: createdAt
      },
      {
        id: "USR-STAFF-01",
        fullName: "Trần Thu Hà",
        username: "nhanvien",
        phone: "0912345678",
        email: "nhanvien@caffeportico.vn",
        password: "Nhanvien@123",
        role: "staff",
        createdAt: createdAt
      },
      {
        id: "USR-STAFF-02",
        fullName: "Phạm Quốc Bảo",
        username: "nhanvien2",
        phone: "0934567890",
        email: "baopham@caffeportico.vn",
        password: "Nhanvien@123",
        role: "staff",
        createdAt: createdAt
      },
      {
        id: "USR-CUST-01",
        fullName: "Lê Hoàng Nam",
        username: "khach",
        phone: "0987654321",
        email: "lehoangnam@gmail.com",
        password: "Khach@123",
        role: "customer",
        createdAt: createdAt
      }
    ];
  }

  function buildInitialProducts() {
    const createdAt = daysAgoISO(40, 8, 30);
    return [
      {
        id: "PRD-01",
        name: "Espresso Romano Chanh Vàng",
        category: "Cà phê Cổ điển",
        price: 48000,
        description: "Một shot Espresso đậm vừa, ghim lát chanh vàng tươi trên miệng tách cho mùi thơm nhẹ và hậu vị thanh.",
        image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: true,
        createdAt: createdAt
      },
      {
        id: "PRD-02",
        name: "Cappuccino Nóng Truyền Thống",
        category: "Cà phê Cổ điển",
        price: 58000,
        description: "Espresso pha máy cùng sữa tươi đánh nóng mịn, lớp bọt dày vừa phải, uống ấm buổi sáng rất êm.",
        image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: true,
        createdAt: createdAt
      },
      {
        id: "PRD-03",
        name: "Cà Phê Sữa Hạnh Nhân Đá",
        category: "Cà phê Cổ điển",
        price: 65000,
        description: "Cà phê pha máy lắc lạnh với sữa hạnh nhân rang thơm bùi và chút đường mía, béo nhẹ không ngấy.",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: true,
        createdAt: createdAt
      },
      {
        id: "PRD-04",
        name: "Cold Brew Cam Vàng Hương Thảo",
        category: "Cà phê Cổ điển",
        price: 68000,
        description: "Cà phê ủ lạnh 18 tiếng pha cùng nước cam tươi vắt và một nhánh hương thảo, mát và dễ uống.",
        image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-05",
        name: "Cà Phê Kem Muối Biển",
        category: "Cà phê Cổ điển",
        price: 59000,
        description: "Cà phê phin đậm đà phủ lớp kem tươi đánh bông dằn chút muối biển, mặn ngọt vừa miệng.",
        image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-06",
        name: "Trà Hoa Cúc Lá Ô Liu Mật Ong",
        category: "Trà & Thảo mộc",
        price: 55000,
        description: "Trà hoa cúc trắng hãm nóng cùng lá ô liu khô và mật ong hoa nhãn, không chứa caffeine, uống dịu cổ.",
        image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: true,
        createdAt: createdAt
      },
      {
        id: "PRD-07",
        name: "Trà Đào Cam Sả",
        category: "Trà & Thảo mộc",
        price: 58000,
        description: "Trà đen ủ lạnh pha với nước cam tươi, sả nấu thơm và hai miếng đào ngâm giòn ngọt.",
        image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-08",
        name: "Trà Bá Tước Kem Phô Mai",
        category: "Trà & Thảo mộc",
        price: 62000,
        description: "Trà Earl Grey thơm mùi vỏ cam Bergamot, bên trên là lớp kem phô mai mịn béo nhẹ.",
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-09",
        name: "Trà Ô Long Lựu Đỏ Hoa Hồng",
        category: "Trà & Thảo mộc",
        price: 64000,
        description: "Trà ô long vị thanh pha cùng nước ép lựu đỏ chua ngọt nhẹ, thoảng hương hoa hồng khô.",
        image: "https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-10",
        name: "Trà Xanh Bạc Hà Lá Tươi",
        category: "Trà & Thảo mộc",
        price: 52000,
        description: "Trà xanh nguyên lá ủ cùng nắm lá bạc hà tươi đập nhẹ, uống nóng hay thêm đá đều mát họng.",
        image: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=700&q=80",
        available: false,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-11",
        name: "Đá Xay Cacao Hạt Phỉ",
        category: "Đá xay & Nước ép",
        price: 75000,
        description: "Sữa tươi xay đá mịn cùng cacao nguyên chất, sốt hạt phỉ béo bùi và lớp kem tươi phủ bánh giòn.",
        image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: true,
        createdAt: createdAt
      },
      {
        id: "PRD-12",
        name: "Sinh Tố Sung Mỹ Sữa Chua Hy Lạp",
        category: "Đá xay & Nước ép",
        price: 72000,
        description: "Sữa chua Hy Lạp nhà làm xay cùng sung chín ngọt tự nhiên, thêm ít hạt chia và mật ong.",
        image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-13",
        name: "Nước Ép Cam Tươi & Bưởi Hồng",
        category: "Đá xay & Nước ép",
        price: 60000,
        description: "Ép trực tiếp khi khách gọi từ cam vàng và bưởi hồng, giữ vị chua ngọt tự nhiên không pha đường.",
        image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-14",
        name: "Soda Chanh Vàng Bạc Hà",
        category: "Đá xay & Nước ép",
        price: 56000,
        description: "Soda lạnh khuấy cùng cốt chanh vàng tươi và chút siro đường phèn, giải khát cực đã buổi trưa nắng.",
        image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-15",
        name: "Bánh Tiramisu Cà Phê Ý",
        category: "Bánh ngọt Âu",
        price: 78000,
        description: "Cốt bánh thấm cà phê Espresso mới pha, xen lớp kem phô mai Mascarpone mềm nhẹ và bột cacao đắng.",
        image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: true,
        createdAt: createdAt
      },
      {
        id: "PRD-16",
        name: "Croissant Bơ Pháp Nhân Hạnh Nhân",
        category: "Bánh ngọt Âu",
        price: 54000,
        description: "Bánh sừng bò ngàn lớp nướng giòn rụm, bên trong có nhân kem hạnh nhân bùi nhẹ, ăn ấm là ngon nhất.",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-17",
        name: "Bánh Ống Cannoli Kem Ricotta",
        category: "Bánh ngọt Âu",
        price: 66000,
        description: "Vỏ bánh giòn nhồi kem phô mai Ricotta đánh bông lúc khách gọi để giữ độ giòn, điểm chút mứt vỏ cam.",
        image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      },
      {
        id: "PRD-18",
        name: "Tart Chanh Vàng Kem Meringue",
        category: "Bánh ngọt Âu",
        price: 68000,
        description: "Đế bánh quy bơ giòn thơm, nhân kem chanh chua dịu cân bằng với lớp kem trứng khò mặt ngọt nhẹ.",
        image: "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=700&q=80",
        available: true,
        featured: false,
        createdAt: createdAt
      }
    ];
  }

  function buildInitialTables() {
    return [
      { id: "TBL-V01", name: "Bàn V01", area: "Hiên Vòm Ngoài Trời", capacity: 2, manualStatus: "available" },
      { id: "TBL-V02", name: "Bàn V02", area: "Hiên Vòm Ngoài Trời", capacity: 2, manualStatus: "available" },
      { id: "TBL-V03", name: "Bàn V03", area: "Hiên Vòm Ngoài Trời", capacity: 4, manualStatus: "available" },
      { id: "TBL-V04", name: "Bàn V04", area: "Hiên Vòm Ngoài Trời", capacity: 4, manualStatus: "available" },
      { id: "TBL-C01", name: "Bàn C01", area: "Sảnh Cột Đá Cổ Điển", capacity: 4, manualStatus: "available" },
      { id: "TBL-C02", name: "Bàn C02", area: "Sảnh Cột Đá Cổ Điển", capacity: 4, manualStatus: "available" },
      { id: "TBL-C03", name: "Bàn C03", area: "Sảnh Cột Đá Cổ Điển", capacity: 6, manualStatus: "available" },
      { id: "TBL-C04", name: "Bàn C04", area: "Sảnh Cột Đá Cổ Điển", capacity: 8, manualStatus: "available" },
      { id: "TBL-G01", name: "Bàn G01", area: "Vườn Ô Liu Tầng Thượng", capacity: 2, manualStatus: "available" },
      { id: "TBL-G02", name: "Bàn G02", area: "Vườn Ô Liu Tầng Thượng", capacity: 4, manualStatus: "available" },
      { id: "TBL-G03", name: "Bàn G03", area: "Vườn Ô Liu Tầng Thượng", capacity: 6, manualStatus: "available" },
      { id: "TBL-G04", name: "Bàn G04", area: "Vườn Ô Liu Tầng Thượng", capacity: 10, manualStatus: "available" }
    ];
  }

  function buildInitialBookings() {
    const soon = new Date(Date.now() + 60 * 60 * 1000);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(18, 30, 0, 0);

    return [
      {
        id: "BK-2601",
        userId: "USR-CUST-01",
        customerName: "Lê Hoàng Nam",
        customerPhone: "0987654321",
        date: ns.storage.toDateInputValue(tomorrow),
        time: "18:30",
        guestCount: 4,
        area: "Vườn Ô Liu Tầng Thượng",
        tableId: "TBL-G02",
        tableName: "Bàn G02",
        note: "Cho mình xin bàn thoáng góc lan can nhé.",
        status: "pending",
        createdAt: daysAgoISO(0, 8, 15)
      },
      {
        id: "BK-2602",
        userId: "USR-CUST-01",
        customerName: "Đặng Minh Châu",
        customerPhone: "0978123456",
        date: ns.storage.toDateInputValue(soon),
        time: ns.storage.toTimeInputValue(soon),
        guestCount: 4,
        area: "Hiên Vòm Ngoài Trời",
        tableId: "TBL-V03",
        tableName: "Bàn V03",
        note: "Mình ngồi trao đổi công việc khoảng hơn 1 tiếng.",
        status: "confirmed",
        createdAt: daysAgoISO(0, 7, 45)
      }
    ];
  }

  function makeOrderItem(products, productId, quantity, note) {
    const p = products.find(function (item) {
      return item.id === productId;
    });
    return {
      productId: p.id,
      productName: p.name,
      unitPrice: p.price,
      quantity: quantity,
      note: note || "",
      lineTotal: p.price * quantity
    };
  }

  function buildSampleInvoicesAndOrders(products) {
    const historicalConfigs = [
      { code: "HD-3001", ord: "ORD-3001", days: 0, hour: 8, min: 40, tableId: "TBL-V01", tableName: "Bàn V01", type: "dine-in", cust: "Vũ Thanh Tùng", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "cash", discount: 0, items: [["PRD-01", 2, "Ít đường"], ["PRD-16", 2, "Làm ấm bánh"]] },
      { code: "HD-3002", ord: "ORD-3002", days: 0, hour: 9, min: 50, tableId: "", tableName: "Mang đi", type: "takeaway", cust: "Lê Hoàng Nam", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "transfer", discount: 10000, items: [["PRD-03", 2, ""], ["PRD-15", 1, ""]] },
      { code: "HD-3003", ord: "ORD-3003", days: 1, hour: 15, min: 20, tableId: "TBL-C02", tableName: "Bàn C02", type: "dine-in", cust: "Hoàng Bích Ngọc", staffId: "USR-STAFF-02", staffName: "Phạm Quốc Bảo", method: "transfer", discount: 0, items: [["PRD-11", 2, ""], ["PRD-06", 1, "Uống nóng"], ["PRD-17", 2, ""]] },
      { code: "HD-3004", ord: "ORD-3004", days: 2, hour: 19, min: 10, tableId: "TBL-G03", tableName: "Bàn G03", type: "dine-in", cust: "Nguyễn Đức Anh", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "cash", discount: 25000, items: [["PRD-02", 3, ""], ["PRD-15", 2, ""], ["PRD-14", 2, ""]] },
      { code: "HD-3005", ord: "ORD-3005", days: 4, hour: 10, min: 15, tableId: "TBL-V02", tableName: "Bàn V02", type: "dine-in", cust: "Khách lẻ tại quầy", staffId: "USR-STAFF-02", staffName: "Phạm Quốc Bảo", method: "cash", discount: 0, items: [["PRD-04", 2, ""], ["PRD-18", 1, ""]] },
      { code: "HD-3006", ord: "ORD-3006", days: 6, hour: 16, min: 45, tableId: "TBL-C03", tableName: "Bàn C03", type: "dine-in", cust: "Trịnh Gia Huy", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "transfer", discount: 15000, items: [["PRD-08", 2, ""], ["PRD-11", 2, ""], ["PRD-15", 2, ""]] },
      { code: "HD-3007", ord: "ORD-3007", days: 9, hour: 14, min: 5, tableId: "", tableName: "Mang đi", type: "takeaway", cust: "Phan Lan Hương", staffId: "USR-STAFF-02", staffName: "Phạm Quốc Bảo", method: "transfer", discount: 0, items: [["PRD-07", 3, "Ít đá"], ["PRD-16", 3, ""]] },
      { code: "HD-3008", ord: "ORD-3008", days: 12, hour: 20, min: 0, tableId: "TBL-G04", tableName: "Bàn G04", type: "dine-in", cust: "Nhóm anh Khôi", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "transfer", discount: 40000, items: [["PRD-02", 4, ""], ["PRD-09", 3, ""], ["PRD-15", 3, ""], ["PRD-17", 2, ""]] },
      { code: "HD-3009", ord: "ORD-3009", days: 16, hour: 9, min: 30, tableId: "TBL-V04", tableName: "Bàn V04", type: "dine-in", cust: "Bùi Quang Khải", staffId: "USR-STAFF-02", staffName: "Phạm Quốc Bảo", method: "cash", discount: 0, items: [["PRD-01", 2, ""], ["PRD-05", 2, ""]] },
      { code: "HD-3010", ord: "ORD-3010", days: 20, hour: 17, min: 25, tableId: "TBL-C04", tableName: "Bàn C04", type: "dine-in", cust: "Lý Mỹ Linh", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "transfer", discount: 20000, items: [["PRD-12", 2, ""], ["PRD-13", 2, ""], ["PRD-18", 2, ""]] },
      { code: "HD-3011", ord: "ORD-3011", days: 24, hour: 11, min: 10, tableId: "TBL-G01", tableName: "Bàn G01", type: "dine-in", cust: "Lê Hoàng Nam", staffId: "USR-STAFF-02", staffName: "Phạm Quốc Bảo", method: "cash", discount: 0, items: [["PRD-03", 1, ""], ["PRD-06", 1, ""], ["PRD-16", 1, ""]] },
      { code: "HD-3012", ord: "ORD-3012", days: 28, hour: 18, min: 40, tableId: "TBL-C01", tableName: "Bàn C01", type: "dine-in", cust: "Ngô Thanh Vân", staffId: "USR-STAFF-01", staffName: "Trần Thu Hà", method: "transfer", discount: 0, items: [["PRD-11", 2, ""], ["PRD-15", 2, ""]] }
    ];

    const orders = [];
    const invoices = [];

    historicalConfigs.forEach(function (cfg) {
      const builtItems = cfg.items.map(function (entry) {
        return makeOrderItem(products, entry[0], entry[1], entry[2]);
      });
      const subtotal = builtItems.reduce(function (sum, i) {
        return sum + i.lineTotal;
      }, 0);
      const afterDiscount = Math.max(0, subtotal - cfg.discount);
      const vatAmount = Math.round(afterDiscount * 0.08);
      const totalAmount = afterDiscount + vatAmount;
      const paidAt = daysAgoISO(cfg.days, cfg.hour, cfg.min);
      const cashReceived = cfg.method === "cash" ? Math.ceil(totalAmount / 50000) * 50000 : totalAmount;

      orders.push({
        id: cfg.ord,
        userId: cfg.cust === "Lê Hoàng Nam" ? "USR-CUST-01" : "",
        customerName: cfg.cust,
        orderType: cfg.type,
        tableId: cfg.tableId,
        tableName: cfg.tableName,
        items: builtItems,
        subtotal: subtotal,
        status: "paid",
        note: "",
        createdBy: cfg.staffName,
        createdAt: paidAt,
        updatedAt: paidAt
      });

      invoices.push({
        id: cfg.code,
        orderId: cfg.ord,
        tableId: cfg.tableId,
        tableName: cfg.tableName,
        orderType: cfg.type,
        customerName: cfg.cust,
        staffId: cfg.staffId,
        staffName: cfg.staffName,
        items: builtItems,
        subtotal: subtotal,
        discountType: "amount",
        discountValue: cfg.discount,
        discountAmount: cfg.discount,
        vatRate: 8,
        vatAmount: vatAmount,
        totalAmount: totalAmount,
        paymentMethod: cfg.method,
        cashReceived: cashReceived,
        changeAmount: cashReceived - totalAmount,
        paidAt: paidAt
      });
    });

    const activeItems1 = [
      makeOrderItem(products, "PRD-02", 2, "Rắc ít bột cacao"),
      makeOrderItem(products, "PRD-15", 1, "")
    ];
    const activeSub1 = activeItems1.reduce(function (s, i) { return s + i.lineTotal; }, 0);

    orders.unshift({
      id: "ORD-3101",
      userId: "",
      customerName: "Khách bàn C01",
      orderType: "dine-in",
      tableId: "TBL-C01",
      tableName: "Bàn C01",
      items: activeItems1,
      subtotal: activeSub1,
      status: "served",
      note: "Khách xin thêm ly nước lọc",
      createdBy: "Trần Thu Hà",
      createdAt: daysAgoISO(0, 9, 10),
      updatedAt: daysAgoISO(0, 9, 25)
    });

    const activeItems2 = [
      makeOrderItem(products, "PRD-06", 1, "Ít mật ong"),
      makeOrderItem(products, "PRD-16", 2, "Hâm nóng bánh")
    ];
    const activeSub2 = activeItems2.reduce(function (s, i) { return s + i.lineTotal; }, 0);

    orders.unshift({
      id: "ORD-3102",
      userId: "USR-CUST-01",
      customerName: "Lê Hoàng Nam",
      orderType: "takeaway",
      tableId: "",
      tableName: "Mang đi",
      items: activeItems2,
      subtotal: activeSub2,
      status: "pending",
      note: "Để riêng hộp bánh giúp mình nhé",
      createdBy: "Lê Hoàng Nam",
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    });

    return { orders: orders, invoices: invoices };
  }

  function buildInitialFeedbacks() {
    return [
      {
        id: "FB-2603",
        userId: "",
        orderId: "ORD-3006",
        senderName: "Trịnh Gia Huy",
        phone: "0938112233",
        topic: "Phục vụ",
        rating: 4,
        content: "Sân thượng vườn ô liu buổi tối mát và lên đèn ấm cúng. Tối cuối tuần hơi đông nên chờ nước khoảng 10 phút nhưng các bạn nhân viên hỗ trợ rất nhiệt tình.",
        visible: true,
        replyText: "",
        repliedBy: "",
        repliedAt: "",
        createdAt: daysAgoISO(1, 20, 15)
      },
      {
        id: "FB-2602",
        userId: "USR-CUST-01",
        orderId: "ORD-3002",
        senderName: "Lê Hoàng Nam",
        phone: "0987654321",
        topic: "Đồ uống",
        rating: 5,
        content: "Espresso Romano thêm lát chanh vàng uống buổi sáng rất tỉnh táo mà hậu vị thanh. Bánh sừng bò nhân hạnh nhân nướng ấm giòn rụm, rất đáng thử.",
        visible: true,
        replyText: "Cảm ơn anh Nam đã ghé quán mỗi sáng! Bếp bánh luôn ra mẻ Croissant đầu tiên lúc 07:00 để khách dùng kèm cà phê nóng ạ.",
        repliedBy: "Nguyễn Minh Quân",
        repliedAt: daysAgoISO(2, 11, 30),
        createdAt: daysAgoISO(3, 9, 20)
      },
      {
        id: "FB-2601",
        userId: "",
        orderId: "",
        senderName: "Đặng Minh Châu",
        phone: "0978123456",
        topic: "Không gian",
        rating: 5,
        content: "Sảnh cột đá bên trong yên tĩnh, bàn rộng và ổ điện bố trí ngay cạnh từng góc nên ngồi làm việc cả buổi chiều rất dễ chịu.",
        visible: true,
        replyText: "Rất vui vì không gian sảnh trong nhà hợp ý bạn Châu. Hẹn gặp lại bạn ở Portico nhé!",
        repliedBy: "Nguyễn Minh Quân",
        repliedAt: daysAgoISO(5, 16, 0),
        createdAt: daysAgoISO(6, 14, 40)
      }
    ];
  }

  function seedIfNeeded() {
    const SEED_VERSION = "v4_card_match";
    const currentSeed = localStorage.getItem(ns.KEYS.SEEDED);
    if (currentSeed === SEED_VERSION && ns.storage.getUsers().length > 0 && ns.storage.getProducts().length > 0) {
      if (ns.storage.getFeedbacks().length === 0) {
        ns.storage.saveFeedbacks(buildInitialFeedbacks());
      }
      return;
    }

    const existingUsers = ns.storage.getUsers();
    const customUsers = existingUsers.filter(function (u) {
      return !["USR-ADMIN", "USR-STAFF-01", "USR-STAFF-02", "USR-CUST-01"].includes(u.id);
    });

    const users = buildInitialUsers().concat(customUsers);
    const products = buildInitialProducts();
    const tables = buildInitialTables();
    const bookings = buildInitialBookings();
    const sampleData = buildSampleInvoicesAndOrders(products);

    ns.storage.saveUsers(users);
    ns.storage.saveProducts(products);
    ns.storage.saveTables(tables);
    ns.storage.saveBookings(bookings);
    ns.storage.saveOrders(sampleData.orders);
    ns.storage.saveInvoices(sampleData.invoices);
    if (ns.storage.getFeedbacks().length === 0) {
      ns.storage.saveFeedbacks(buildInitialFeedbacks());
    }
    localStorage.setItem(ns.KEYS.SEEDED, SEED_VERSION);
  }

  ns.seedIfNeeded = seedIfNeeded;
})(window.Portico);
