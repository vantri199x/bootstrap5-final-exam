# Caffè Portico — Website Quản Lý & Đặt Món Quán Cà Phê

## 1. Giới Thiệu Dự Án

**Caffè Portico** là ứng dụng web front-end hoàn chỉnh dành cho một quán cà phê kết hợp bánh ngọt Âu, phục vụ đồng thời cả hai nhóm đối tượng trên cùng một nền tảng:
- **Khách ghé quán & khách đặt trực tuyến**: xem không gian, tra cứu thực đơn, đặt bàn trước theo khung giờ, thêm món vào giỏ kèm ghi chú khẩu vị và theo dõi trạng thái pha chế.
- **Nhân viên vận hành & Quản trị viên**: theo dõi sơ đồ bàn trực quan, lên đơn tại quầy (POS) cho khách ngồi tại bàn hoặc mua mang đi, điều phối tiến trình pha chế, thu ngân (giảm giá, VAT, tiền mặt tính tiền thừa hoặc chuyển khoản VietQR), in hóa đơn khổ nhiệt, xem báo cáo doanh thu và quản lý thực đơn.

Giao diện được thiết kế theo **phong cách Địa Trung Hải kết hợp kiến trúc phương Tây cổ điển**: nền trắng tường vôi (`#FAF7F2`), điểm nhấn xanh cobalt (`#1B4D89`), đất nung terracotta (`#C65D3B`), xanh ô liu (`#556B4D`) và vàng cát đá travertine (`#DFC9A6`), đi cùng họa tiết gạch men Majolica, khung cửa vòm bán nguyệt và thức cột đá Doric bằng CSS3/SVG thuần.

---

## 2. Công Nghệ Sử Dụng & Ràng Buộc Kỹ Thuật

- **HTML5 & CSS3**: Bố cục ngữ nghĩa, ghi đè biến gốc `--bs-*` của Bootstrap, biểu đồ cột bằng CSS Flexbox, quy tắc `@media print` chuyên biệt để in hóa đơn sạch gọn.
- **Bootstrap 5.3.3 (CDN) & Bootstrap Icons 1.11.3**: Giữ vai trò chủ đạo trong toàn bộ giao diện (`Grid`, `Utilities`, `Navbar`, `Card`, `Modal`, `Table`, `Form Validation`, `Offcanvas`, `Toast`, `Tabs/Pills`, `Pagination`).
- **JavaScript thuần (Vanilla JS - ES6+)**: Tổ chức theo mô-đun IIFE dưới namespace `window.Portico`, dùng thẻ `<script>` thường (không dùng ES Module, không `fetch` tệp cục bộ, không jQuery, không framework ngoài, không bước build).
- **Google Fonts hỗ trợ tiếng Việt**: Cặp chữ nghệ thuật cổ điển Hy Lạp – La Mã `Cormorant Garamond` & `Playfair Display` cho tiêu đề, chữ khắc in hoa (inscription) và chữ cái đầu đoạn (drop-cap); kết hợp `Be Vietnam Pro` (bật `lining-nums tabular-nums`) cho nội dung và toàn bộ số liệu tiền tệ.
- **Lưu trữ phía trình duyệt**:
  - `localStorage`: lưu bền vững người dùng, món ăn, sơ đồ bàn, giỏ món, lịch đặt bàn, đơn hàng, lịch sử hóa đơn và phản hồi đánh giá hai chiều của khách hàng (`portico_feedbacks`).
  - `sessionStorage`: lưu phiên đăng nhập hiện tại và thông báo chuyển trang.
- **An toàn hiển thị**: Mọi dữ liệu do người dùng nhập đều đi qua hàm lọc `escapeHtml()` trước khi đưa vào DOM nhằm ngăn lỗi chèn mã HTML/XSS; toàn bộ hình ảnh đều gắn bộ xử lý `onerror` tự động chuyển sang ảnh SVG dự phòng khi URL ảnh gặp sự cố.

---

## 3. Cấu Trúc Thư Mục

```text
bootstrap5-final-exam/
├── index.html                  # Trang chủ (Hero cửa vòm, câu chuyện quán, món nổi bật, 3 khu ngồi, giờ mở cửa & liên hệ)
├── menu.html                   # Thực đơn (Lọc nhóm, tìm kiếm, sắp xếp giá, chỉ hiện món còn, phân trang, chọn ghi chú)
├── login.html                  # Đăng nhập (Kèm nút chọn nhanh tài khoản mẫu theo từng vai trò)
├── register.html               # Đăng ký tài khoản Khách hàng (Kiểm tra hợp lệ & chống trùng tên đăng nhập)
├── booking.html                # Đặt bàn trực tuyến (Sơ đồ chọn bàn trực quan, kiểm tra quá khứ, sức chứa & trùng ±2 giờ)
├── cart.html                   # Giỏ món & Gửi đơn (Tăng/giảm/xóa, ghi chú riêng từng món, xem mã QR quán, gửi đơn)
├── my-orders.html              # Đơn nước & Lịch đặt bàn của khách (Xem tiến trình, xem QR/hóa đơn, hủy khi đang chờ)
├── staff.html                  # Quầy Nhân viên (Sơ đồ 12 bàn, POS tạo đơn, duyệt đơn/lịch, thu ngân & in hóa đơn)
├── admin.html                  # Quản trị viên (Báo cáo doanh thu & biểu đồ cột, lịch sử hóa đơn & in lại, CRUD thực đơn)
├── README.md                   # Tài liệu hướng dẫn sử dụng và mô tả kỹ thuật
├── css/
│   └── style.css               # Ghi đè biến --bs-*, họa tiết Địa Trung Hải, bảng điều hành, biểu đồ cột & CSS @media print
├── js/
│   ├── storage.js              # Tầng đọc/ghi localStorage & sessionStorage, định dạng VNĐ/ngày giờ VN, escapeHtml, giỏ hàng
│   ├── seed.js                 # Khởi tạo dữ liệu mẫu tự động (tài khoản, 18 món/4 nhóm, 12 bàn/3 khu, hóa đơn 30 ngày qua)
│   ├── auth.js                 # Xác thực đăng ký/đăng nhập/đăng xuất và chặn truy cập trái quyền ngay khi tải trang
│   ├── common.js               # Navbar động theo vai trò, Offcanvas giỏ món, Toast, Modal xác nhận, mẫu xem & in hóa đơn
│   ├── index.js                # Xử lý dữ liệu Trang chủ
│   ├── menu.js                 # Xử lý lọc, tìm kiếm, sắp xếp, phân trang và tùy chọn món trên trang Thực đơn
│   ├── login.js                # Xử lý đăng nhập và điều hướng theo quyền
│   ├── register.js             # Xử lý kiểm tra hợp lệ và tạo tài khoản khách hàng mới
│   ├── booking.js              # Xử lý sơ đồ bàn theo khung giờ và ràng buộc đặt bàn
│   ├── cart.js                 # Xử lý cập nhật giỏ hàng và tạo đơn gọi món
│   ├── my-orders.js            # Xử lý xem lịch sử đơn/đặt bàn cá nhân và hủy yêu cầu đang chờ
│   ├── staff.js                # Xử lý sơ đồ 12 bàn, POS tạo order, duyệt trạng thái và thu ngân xuất hóa đơn
│   └── admin.js                # Xử lý thống kê doanh thu, tra cứu hóa đơn và thêm/sửa/xóa món
└── assets/
    ├── logo-arch.svg           # Biểu trưng cổng vòm Caffè Portico (navbar, chân trang & favicon)
    ├── logo-lockup.svg         # Biểu trưng ngang kèm tên "Caffè Portico" (trang đăng nhập/đăng ký)
    ├── hero-mediterranean.svg  # Minh họa khung cảnh hiên vòm đá Địa Trung Hải ở Trang chủ
    ├── tile-pattern.svg        # Họa tiết dải gạch men Majolica
    ├── placeholder-dish.svg    # Hình dự phòng khi ảnh món ăn bị lỗi tải
    ├── placeholder-space.svg   # Hình dự phòng khi ảnh không gian/mã QR bị lỗi tải
    ├── greek-meander.svg       # Đường diềm kỷ hà Hy Lạp (Greek Key / Meander)
    ├── laurel-divider.svg      # Hoa văn nhành ô liu – nguyệt quế ngăn cách cổ điển
    ├── qr-payment.jpg          # Ảnh mã VietQR thanh toán chuyển khoản của quán
    └── qr-invoice.png          # Ảnh mã QR in kèm trên mẫu hóa đơn chuyển khoản
```

---

## 4. Cách Chạy Dự Án

Ứng dụng là front-end thuần túy, không cần cài đặt thư viện hay biên dịch:

1. **Cách 1 — Mở trực tiếp tệp HTML**:
   - Nhấp đúp trực tiếp vào tệp `index.html` trong thư mục dự án bằng trình duyệt hiện đại (Google Chrome, Microsoft Edge, Firefox, Safari).
   - Lưu ý: Cần có kết nối Internet để trình duyệt tải Bootstrap 5.3, Bootstrap Icons từ CDN và phông chữ từ Google Fonts (nếu mất mạng, ảnh món ăn bên ngoài sẽ tự động chuyển về ảnh SVG nội bộ trong `assets/`).
2. **Cách 2 — Chạy qua máy chủ tĩnh cục bộ (khuyên dùng khi phát triển)**:
   - Dùng tiện ích **Live Server** trên VS Code, hoặc mở terminal tại thư mục gốc dự án và chạy:
     ```bash
     python -m http.server 8123
     ```
   - Sau đó truy cập `http://127.0.0.1:8123/index.html`.

---

## 5. Tài Khoản Mẫu Có Sẵn

Khi mở trang lần đầu, `js/seed.js` tự động khởi tạo các tài khoản mẫu sau (trên trang `login.html` có sẵn nút bấm điền nhanh để tiện kiểm thử):

| Vai trò | Tên đăng nhập | Mật khẩu | Họ và tên | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Quản trị viên** | `admin` | `Admin@123` | Nguyễn Minh Quân | Toàn quyền hệ thống + Doanh thu, Hóa đơn, Quản lý món |
| **Nhân viên** | `nhanvien` | `Nhanvien@123` | Trần Thu Hà | Sơ đồ bàn, tạo order POS, xử lý đơn/lịch, thu ngân & in HĐ |
| **Nhân viên (phụ)** | `nhanvien2` | `Nhanvien@123` | Phạm Quốc Bảo | Dùng để kiểm thử bộ lọc hóa đơn theo từng nhân viên thu ngân |
| **Khách hàng** | `khach` | `Khach@123` | Lê Hoàng Nam | Đặt bàn, thêm giỏ món, gọi món, xem và hủy đơn/lịch đang chờ |

*(Mọi tài khoản đăng ký mới qua trang `register.html` luôn được gán vai trò `customer` — Khách hàng).*

---

## 6. Bảng Phân Quyền Truy Cập

Hàm `enforceRouteAccess()` trong `js/auth.js` kiểm tra phiên đăng nhập ngay khi trang vừa nạp, tự động ẩn nội dung và chuyển hướng nếu người dùng không đủ quyền (kể cả khi gõ trực tiếp đường dẫn lên thanh địa chỉ trình duyệt):

| Trang | Khách vãng lai | Khách hàng (`customer`) | Nhân viên (`staff`) | Quản trị viên (`admin`) |
| :--- | :---: | :---: | :---: | :---: |
| `index.html` (Trang chủ) | Cho phép | Cho phép | Cho phép | Cho phép |
| `menu.html` (Thực đơn) | Cho phép | Cho phép | Cho phép (chế độ xem) | Cho phép |
| `login.html`, `register.html` | Cho phép | Chuyển về `index.html` | Chuyển về `staff.html` | Chuyển về `admin.html` |
| `booking.html` (Đặt bàn) | Chặn → `login.html` | Cho phép | Chặn → `staff.html` | Cho phép |
| `cart.html` (Giỏ món) | Chặn → `login.html` | Cho phép | Chặn → `staff.html` | Cho phép |
| `my-orders.html` (Đơn của tôi) | Chặn → `login.html` | Cho phép | Chặn → `staff.html` | Cho phép |
| `staff.html` (Quầy Nhân viên) | Chặn → `login.html` | Chặn → `index.html` | Cho phép | Cho phép |
| `admin.html` (Quản trị viên) | Chặn → `login.html` | Chặn → `index.html` | Chặn → `staff.html` | Cho phép |

---

## 7. Chức Năng & Tính Năng Chi Tiết Theo Từng Vai Trò

### 7.1. Khách vãng lai (Chưa đăng nhập)
- Xem trang chủ: khu Hero cửa vòm, giới thiệu quán, 6 món nổi bật, 3 không gian ngồi kèm số lượng bàn trống thực tế, lịch mở cửa và gửi lời nhắn liên hệ.
- Xem toàn bộ thực đơn: lọc theo 4 danh mục, tìm kiếm theo từ khóa, sắp xếp giá tăng/giảm/tên, lọc chỉ món còn phục vụ, phân trang.
- Chọn thử món vào giỏ tạm (Offcanvas giỏ món nhanh); khi chuyển sang bước đặt đơn hệ thống sẽ yêu cầu đăng nhập và tự động gộp giỏ tạm vào tài khoản vừa đăng nhập.
- Đăng ký tài khoản khách hàng mới và đăng nhập.

### 7.2. Khách hàng (`customer`)
- Toàn bộ quyền xem của khách vãng lai.
- **Giỏ hàng & Gọi món**: tăng/giảm số lượng, xóa từng món hoặc làm trống giỏ, ghi chú khẩu vị riêng cho từng món (*Ít đá, Ít ngọt, Hâm ấm bánh...*), chọn **Dùng tại bàn** (tự gợi ý bàn khách đã đặt trước) hoặc **Mang đi**, xem mã QR chuyển khoản của quán và gửi đơn tới quầy pha chế.
- **Đặt bàn trực tuyến**: chọn ngày, giờ, số khách, lọc khu vực và bấm chọn bàn trực tiếp trên sơ đồ bàn theo khung giờ.
- **Quản lý đơn & lịch hẹn cá nhân**: theo dõi thanh tiến trình 4 bước của đơn nước, xem mã QR thanh toán hoặc xem lại hóa đơn đã thu tiền; **hủy đơn gọi món hoặc hủy lịch đặt bàn** khi trạng thái vẫn còn là *Chờ xác nhận*.

### 7.3. Nhân viên (`staff`)
- **Sơ đồ 12 bàn trực quan**: theo dõi tức thì 3 trạng thái **Trống**, **Đã đặt**, **Đang phục vụ** chia theo 3 khu vực kiến trúc; hỗ trợ giữ bàn thủ công, đón khách nhận bàn đã đặt hoặc bấm thu tiền ngay trên thẻ bàn.
- **POS Tạo Order tại quầy**: tìm/lọc món nhanh, chạm chọn món lên phiếu cho khách ngồi tại bàn hoặc khách mua mang đi, thêm ghi chú từng món và chuyển pha chế.
- **Điều phối đơn & lịch đặt bàn**: xác nhận hoặc hủy lịch đặt bàn của khách; chuyển tuần tự trạng thái đơn *Chờ xác nhận → Đang pha chế → Đã phục vụ → Thanh toán* (hoặc *Hủy*).
- **Thu ngân & Xuất/In hóa đơn**: áp dụng giảm giá theo `%` hoặc `VNĐ`, tính thuế `VAT`, chọn thu **Tiền mặt** (gợi ý mệnh giá nhanh và tự tính tiền thừa trả khách) hoặc **Chuyển khoản** (hiển thị ảnh VietQR của quán kèm số tiền & nội dung tự động), xuất hóa đơn và in qua `window.print()`.

### 7.4. Quản trị viên (`admin`)
- Bao gồm toàn bộ chức năng của **Khách hàng** và **Nhân viên**.
- **Báo cáo doanh thu**: lọc theo *Hôm nay*, *7 ngày qua*, *30 ngày qua* hoặc *Khoảng ngày tùy chọn*; thống kê Tổng doanh thu, Số hóa đơn (tách Tiền mặt / Chuyển khoản), Giá trị trung bình mỗi đơn, Tổng số phần bán ra; trực quan hóa bằng **biểu đồ cột HTML/CSS** và bảng xếp hạng **Top 6 món bán chạy**.
- **Lịch sử hóa đơn**: tìm theo mã hóa đơn/mã đơn/tên khách, lọc theo ngày thu và nhân viên thu ngân, phân trang, mở xem chi tiết hóa đơn gốc và in lại bất kỳ lúc nào.
- **Quản lý thực đơn (CRUD)**: tìm kiếm, lọc nhóm và trạng thái; thêm món mới, chỉnh sửa thông tin/ảnh URL (có khung xem trước trực tiếp), đổi nhanh *Còn món / Hết món* bằng 1 chạm, xóa món có **Modal xác nhận** an toàn.

---

## 8. Các Luồng Nghiệp Vụ Chính

1. **Luồng Đặt bàn & Kiểm tra hợp lệ**:
   - Khách chọn `Ngày`, `Giờ`, `Số khách`, `Khu vực` → Sơ đồ 12 bàn tự động khóa các bàn có `sức chứa < số khách` và các bàn đã có lịch hẹn chưa hủy nằm trong khoảng `|Giờ_mới - Giờ_đã_đặt| < 120 phút` (hoặc bàn đang có khách ngồi nếu đặt sát giờ hiện tại).
   - Khi gửi biểu mẫu, hệ thống kiểm tra lại toàn bộ điều kiện (bao gồm chặn thời gian trong quá khứ và ngoài khung nhận khách `07:00 – 21:30`), tạo lịch ở trạng thái `Chờ xác nhận` → Nhân viên duyệt sang `Đã xác nhận` → Khi khách tới quán chuyển sang `Đang nhận bàn` và mở POS gọi món → Khi thanh toán hóa đơn bàn tự động hoàn tất và trở về `Trống`.
2. **Luồng Gọi món (Order)**:
   - Khách gửi từ `cart.html` (khởi tạo `Chờ xác nhận`) hoặc Nhân viên tạo từ tab POS trên `staff.html`.
   - Nhân viên xử lý theo đúng trình tự: `Chờ xác nhận` → `Đang pha chế` → `Đã phục vụ` → `Đã thanh toán` (hoặc `Đã hủy`). Khách chỉ có quyền tự hủy khi đơn còn ở bước `Chờ xác nhận`.
3. **Luồng Thanh toán & Bảo toàn dữ liệu hóa đơn**:
   - Thu ngân mở Modal Thu ngân trên đơn cần tính tiền → Nhập giảm giá (`%` hoặc `VNĐ`), `VAT (%)`, chọn `Tiền mặt` (kiểm tra `tiền khách đưa >= tổng thu`, tính tiền thừa) hoặc `Chuyển khoản` → Xác nhận thu tiền.
   - Hệ thống sao chép độc lập mảng `items` (`productId`, `productName`, `unitPrice`, `quantity`, `note`, `lineTotal`) vào bản ghi hóa đơn mới trong `portico_invoices`. Nhờ cơ chế lưu bản chụp (snapshot) tại thời điểm bán, khi Quản trị viên đổi tên, tăng/giảm giá hoặc xóa món khỏi thực đơn về sau, toàn bộ hóa đơn cũ và số liệu doanh thu lịch sử vẫn chính xác tuyệt đối.

---

## 9. Mô Tả Dữ Liệu Lưu Trữ (`localStorage` & `sessionStorage`)

### `sessionStorage`
- `portico_session`: Thông tin phiên đăng nhập hiện hành (`{ userId, username, fullName, phone, email, role, loginAt }`). Tự động xóa khi đăng xuất hoặc đóng phiên trình duyệt.
- `portico_flash`: Thông báo Toast chuyển tiếp giữa hai trang (`{ message, variant }`).

### `localStorage`
- `portico_seeded_v1`: Cờ phiên bản dữ liệu mẫu đã khởi tạo.
- `portico_users`: Mảng tài khoản người dùng (`id`, `fullName`, `username`, `phone`, `email`, `password`, `role`, `createdAt`).
- `portico_products`: Mảng món trong thực đơn (`id`, `name`, `category`, `price`, `description`, `image`, `available`, `featured`, `createdAt`). Dữ liệu mẫu gồm **18 món** chia đều vào **4 danh mục**.
- `portico_tables`: Mảng **12 bàn** thuộc **3 khu vực** (`id`, `name`, `area`, `capacity`, `manualStatus`).
- `portico_carts`: Đối tượng ánh xạ giỏ hàng theo từng `userId` (và khóa `guest` cho khách chưa đăng nhập).
- `portico_bookings`: Mảng lịch đặt bàn (`id`, `userId`, `customerName`, `customerPhone`, `date`, `time`, `guestCount`, `area`, `tableId`, `tableName`, `note`, `status`, `createdAt`).
- `portico_orders`: Mảng đơn gọi món kèm bản chụp danh sách món (`id`, `userId`, `customerName`, `orderType`, `tableId`, `tableName`, `items`, `subtotal`, `status`, `note`, `createdBy`, `createdAt`, `updatedAt`).
- `portico_invoices`: Mảng hóa đơn đã thanh toán bất biến (`id`, `orderId`, `tableId`, `tableName`, `orderType`, `customerName`, `staffId`, `staffName`, `items`, `subtotal`, `discountType`, `discountValue`, `discountAmount`, `vatRate`, `vatAmount`, `totalAmount`, `paymentMethod`, `cashReceived`, `changeAmount`, `paidAt`). Dữ liệu mẫu có sẵn **12 hóa đơn** rải đều trong 30 ngày gần nhất.

---

## 10. Hạn Chế Của Bản Front-End Thuần Túy & Hướng Phát Triển

### Hạn chế hiện tại
- **Bảo mật chỉ mang tính mô phỏng**: Do không có máy chủ backend, việc kiểm tra đăng nhập, phân quyền đường dẫn và lưu mật khẩu đều diễn ra trên trình duyệt; người dùng am hiểu kỹ thuật có thể xem hoặc chỉnh sửa trực tiếp dữ liệu trong DevTools (`localStorage` / `sessionStorage`).
- **Dữ liệu cục bộ trên một trình duyệt**: Dữ liệu được lưu riêng trên từng trình duyệt của từng máy. Đơn khách đặt trên điện thoại cá nhân sẽ không tự đồng bộ sang máy tính quầy thu ngân nếu không dùng chung cùng một trình duyệt kiểm thử.
- **Thanh toán chuyển khoản mô phỏng**: Mã VietQR hiển thị thông tin thật nhưng việc xác nhận đã nhận tiền do thu ngân bấm xác nhận thủ công, chưa có webhook đối soát ngân hàng tự động.

### Hướng phát triển tiếp theo
- Xây dựng Backend RESTful API (Node.js/Express, NestJS hoặc ASP.NET Core) kết nối cơ sở dữ liệu quan hệ (PostgreSQL / MySQL).
- Mã hóa mật khẩu bằng `bcrypt`, cấp phát phiên làm việc qua `JWT` (`HttpOnly Cookie`) và kiểm tra phân quyền chặt chẽ ở tầng máy chủ.
- Tích hợp `WebSocket` (Socket.IO) để đồng bộ tức thì đơn gọi món từ bàn khách xuống màn hình pha chế và sơ đồ bàn của thu ngân theo thời gian thực.
- Kết nối cổng thanh toán VietQR / Casso / PayOS để tự động gạch nợ hóa đơn ngay khi khách chuyển khoản thành công, đồng thời bổ sung xuất báo cáo doanh thu ra tệp Excel/PDF.

---

## 11. Tổng Hợp Chi Tiết Các Thuộc Tính & Thành Phần Bootstrap 5 Sử Dụng Trong Dự Án

### 11.1. Thư Viện CDN Được Tích Hợp
Trên toàn bộ 9 tệp `.html` của dự án đều nạp đồng bộ 3 gói thư viện chính thức:
1. **Bootstrap 5.3.3 CSS**: `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css`
2. **Bootstrap 5.3.3 JS Bundle** (đã tích hợp sẵn Popper.js cho Dropdown): `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js`
3. **Bootstrap Icons 1.11.3**: `https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css` (dùng xuyên suốt qua cú pháp `<i class="bi bi-*"></i>`).

---

### 11.2. Các Thuộc Tính HTML Đặc Trưng (`data-bs-*` & ARIA)
Dự án khai thác **Data Attributes API** chuẩn của Bootstrap 5 để điều khiển tương tác giao diện:

| Thuộc tính HTML | Chức năng trong dự án | Tệp sử dụng tiêu biểu |
| :--- | :--- | :--- |
| `data-bs-toggle="collapse"` + `data-bs-target="#mainNavCollapse"` | Mở / thu gọn thanh điều hướng trên màn hình `< 1200px` | `js/common.js` |
| `data-bs-toggle="offcanvas"` + `data-bs-target="#quickCartOffcanvas"` | Mở ngăn trượt xem nhanh giỏ món từ cạnh phải màn hình | `js/common.js` |
| `data-bs-dismiss="offcanvas"` | Đóng ngăn trượt Offcanvas giỏ món | `js/common.js` |
| `data-bs-toggle="dropdown"` | Mở menu thả xuống của tài khoản người dùng trên Navbar | `js/common.js` |
| `data-bs-toggle="tab"` + `data-bs-target="#..."` | Chuyển đổi giữa các Tab chức năng không cần tải lại trang | `my-orders.html`, `staff.html`, `admin.html` |
| `data-bs-dismiss="modal"` | Đóng hộp thoại Modal trên nút `.btn-close` và nút Hủy / Đóng | `menu.html`, `staff.html`, `admin.html`, `js/common.js` |
| `data-bs-dismiss="toast"` | Tắt thông báo Toast nổi ở góc dưới bên phải | `js/common.js` |
| `role="switch"`, `role="tablist"`, `role="tab"`, `role="tabpanel"`, `role="progressbar"`, `role="group"`, `role="alert"`, `aria-*` | Bộ thuộc tính ngữ nghĩa & hỗ trợ tiếp cận (Accessibility) đi kèm Switch, Tabs, Progress bar, Button group, Alert, Modal, Offcanvas và Toast | Toàn bộ các trang HTML & `js/common.js`, `js/admin.js` |

---

### 11.3. Ghi Đè Biến CSS Gốc Của Bootstrap 5 (`--bs-*` Custom Properties)
Tệp `css/style.css` tùy biến bảng màu Địa Trung Hải trực tiếp thông qua hệ thống biến CSS gốc của Bootstrap 5:

- **Cấp toàn cục (`:root`)**:
  - Bảng màu chủ đề & RGB: `--bs-primary`, `--bs-primary-rgb` (xanh Cobalt `#1b4d89`); `--bs-secondary`, `--bs-secondary-rgb` (đất nung Terracotta `#c65d3b`); `--bs-success`, `--bs-success-rgb` (xanh Ô liu `#556b4d`); `--bs-warning`, `--bs-warning-rgb` (`#c8963e`); `--bs-danger`, `--bs-danger-rgb` (`#b5382a`); `--bs-light`, `--bs-light-rgb` (`#f2ebe0`); `--bs-dark`, `--bs-dark-rgb` (`#1e2530`).
  - Nền, chữ, viền, phông chữ & liên kết: `--bs-body-bg`, `--bs-body-color`, `--bs-border-color`, `--bs-font-sans-serif`, `--bs-link-color`, `--bs-link-hover-color`.
- **Cấp thành phần (Component-level)**:
  - **Button** (`.btn-primary`, `.btn-outline-primary`, `.btn-secondary`, `.btn-success` và lớp mở rộng `.btn-terracotta`, `.btn-outline-terracotta`): `--bs-btn-color`, `--bs-btn-bg`, `--bs-btn-border-color`, `--bs-btn-hover-color`, `--bs-btn-hover-bg`, `--bs-btn-hover-border-color`, `--bs-btn-active-color`, `--bs-btn-active-bg`, `--bs-btn-active-border-color`.
  - **Nav Pills** (`.nav-pills`): `--bs-nav-pills-link-active-bg`, `--bs-nav-pills-link-active-color`.
  - **Pagination** (`.pagination`): `--bs-pagination-color`, `--bs-pagination-hover-color`, `--bs-pagination-active-bg`, `--bs-pagination-active-border-color`.

---

### 11.4. Hệ Thống Bố Cục & Lưới 12 Cột (Layout & Grid System)
- **Containers**:
  - `.container`: Dùng cho các trang hướng khách hàng (`index.html`, `menu.html`, `booking.html`, `cart.html`, `my-orders.html`, `login.html`, `register.html`) và Footer.
  - `.container-xxl`: Dùng cho thanh Navbar dùng chung và 2 trang điều hành nhiều cột dữ liệu (`staff.html`, `admin.html`).
- **Rows & Gutters**: `.row` kết hợp khoảng cách linh hoạt `.g-2`, `.g-3`, `.g-4`, `.g-sm-3`, `.g-lg-5`.
- **Responsive Columns (5 bậc `xs`, `sm`, `md`, `lg`, `xl`)**: `.col-4`, `.col-5`, `.col-6`, `.col-7`, `.col-8`, `.col-12`, `.col-sm-2`, `.col-sm-4`, `.col-sm-5`, `.col-sm-6`, `.col-sm-7`, `.col-md-4`, `.col-md-5`, `.col-md-6`, `.col-md-7`, `.col-md-8`, `.col-md-10`, `.col-lg-2`, `.col-lg-3`, `.col-lg-4`, `.col-lg-5`, `.col-lg-6`, `.col-lg-7`, `.col-lg-8`, `.col-xl-3`, `.col-xl-6`.

---

### 11.5. Các Thành Phần Giao Diện (Bootstrap 5 Components)
1. **Navbar & Collapse**: `.navbar`, `.navbar-expand-xl`, `.navbar-brand`, `.navbar-toggler`, `.navbar-toggler-icon`, `.collapse`, `.navbar-collapse`, `.navbar-nav`, `.nav-item`, `.nav-link`, `.active`.
2. **Dropdown**: `.dropdown`, `.dropdown-toggle`, `.dropdown-menu`, `.dropdown-menu-end`, `.dropdown-item`, `.dropdown-divider`.
3. **Offcanvas**: `.offcanvas`, `.offcanvas-end`, `.offcanvas-header`, `.offcanvas-title`, `.offcanvas-body`.
4. **Navs, Tabs & Pills**: `.nav`, `.nav-tabs`, `.nav-pills`, `.tab-content`, `.tab-pane`, `.fade`, `.show`, `.active`.
5. **Modal**: `.modal`, `.fade`, `.modal-dialog`, `.modal-lg`, `.modal-dialog-centered`, `.modal-content`, `.modal-header`, `.modal-title`, `.modal-body`, `.modal-footer`.
6. **Toast**: `.toast-container`, `.toast`, `.toast-body` kết hợp `.text-bg-primary`, `.text-bg-success`, `.text-bg-warning`, `.text-bg-danger`, `.text-bg-secondary`.
7. **Card**: `.card`, `.card-header`, `.card-body`, `.card-title`, `.card-text`.
8. **Table**: `.table`, `.table-responsive`, `.table-hover`, `.table-borderless`, `.align-middle`.
9. **Buttons & Button Group**: `.btn`, `.btn-sm`, `.btn-lg`, `.btn-primary`, `.btn-secondary`, `.btn-success`, `.btn-light`, `.btn-outline-primary`, `.btn-outline-secondary`, `.btn-outline-danger`, `.btn-outline-light`, `.btn-group`, `.btn-close`, `.btn-close-white`.
10. **Badge**: `.badge`, `.rounded-pill` (nhãn trạng thái đơn hàng, bàn ngồi và bộ đếm số lượng trên nút Giỏ món).
11. **Alert**: `.alert`, `.alert-danger` (hiển thị thông báo lỗi đăng nhập trên `login.html` và cảnh báo trùng khung giờ đặt bàn trên `booking.html`).
12. **Pagination**: `.pagination`, `.pagination-sm`, `.page-item` (`.active`, `.disabled`), `.page-link` (dùng chung cho thực đơn, cảm nhận trang chủ, POS, đơn hàng, lịch đặt bàn, hóa đơn và quản lý món).
13. **Progress**: `.progress`, `.progress-bar` (biểu diễn tỷ lệ phần bán ra của Top 6 món bán chạy trên `admin.html`).

---

### 11.6. Biểu Mẫu & Kiểm Tra Hợp Lệ (Forms & Validation)
- **Form Controls**: `.form-label`, `.form-control`, `.form-control-sm`, `.form-select`, `.form-select-sm`, `.form-text`.
- **Checks & Switches**: `.form-check`, `.form-switch`, `.form-check-input`, `.form-check-label`.
- **Radio Toggle Buttons**: `.btn-check` kết hợp `<label class="btn btn-outline-primary">` (chọn hình thức *Tại bàn / Mang đi* trên `cart.html`, `staff.html` và phương thức *Tiền mặt / Chuyển khoản* trong Modal thu ngân).
- **Input Group**: `.input-group`, `.input-group-sm`, `.input-group-text` (ghép biểu tượng kính lúp tìm kiếm, nút ẩn/hiện mật khẩu, bộ đếm số lượng `+/-`, nút chuyển chế độ giảm giá `% / VNĐ` và đơn vị thuế `%`).
- **Form Validation**:
  - Thuộc tính `novalidate` trên thẻ `<form>` kết hợp `.needs-validation`, `.was-validated` và `form.checkValidity()` (`js/login.js`).
  - Các lớp trạng thái `.is-invalid`, `.is-valid` và thông điệp `.invalid-feedback` kiểm tra dữ liệu trực tiếp khi `blur` / `submit` (`js/register.js`, `js/index.js`, `js/cart.js`, `js/admin.js`, `js/common.js`).

---

### 11.7. JavaScript API & Sự Kiện Vòng Đời Của Bootstrap 5
Bên cạnh Data API tự động, mã nguồn JavaScript điều khiển trực tiếp các lớp trong namespace `window.bootstrap`:
- **`bootstrap.Toast`**: Khởi tạo `new window.bootstrap.Toast(toastEl, { delay: 3400 })`, gọi `.show()` và lắng nghe sự kiện `hidden.bs.toast` để tự động dọn phần tử khỏi DOM sau khi thông báo đóng (`js/common.js`).
- **`bootstrap.Modal`**: Sử dụng `window.bootstrap.Modal.getOrCreateInstance(modalEl)` với `.show()`, `.hide()`, kết hợp sự kiện `hidden.bs.modal` để xử lý hộp thoại xác nhận bất đồng bộ trả về `Promise<boolean>` trong `confirmDialog()` (`js/common.js`, `js/menu.js`, `js/staff.js`, `js/admin.js`).
- **`bootstrap.Tab`**: Sử dụng `window.bootstrap.Tab.getOrCreateInstance(btn).show()` để mở đúng Tab theo tham số URL (`my-orders.html?tab=bookings`) hoặc tự động chuyển nhân viên từ sơ đồ bàn sang Tab POS / Tab xử lý đơn (`js/my-orders.js`, `js/staff.js`).

---

### 11.8. Nhóm Lớp Tiện Ích (Bootstrap 5 Utilities)
- **Typography & Content**: `.h2`–`.h6`, `.display-4`–`.display-6`, `.lead`, `.small`, `.fs-3`–`.fs-6`, `.fw-normal`, `.fw-medium`, `.fw-semibold`, `.fw-bold`, `.fst-italic`, `.lh-1`, `.lh-sm`, `.text-start`, `.text-center`, `.text-end`, `.text-sm-end`, `.text-nowrap`, `.text-truncate`, `.text-break`, `.text-decoration-none`, `.list-unstyled`.
- **Display, Flexbox & CSS Grid**: `.d-none`, `.d-block`, `.d-sm-inline`, `.d-lg-none`, `.d-flex`, `.d-inline-flex`, `.d-grid`, `.flex-column`, `.flex-sm-row`, `.flex-md-row`, `.flex-lg-row`, `.flex-wrap`, `.flex-nowrap`, `.flex-xl-nowrap`, `.flex-grow-1`, `.flex-shrink-0`, `.justify-content-center`, `.justify-content-between`, `.justify-content-end`, `.justify-content-sm-end`, `.align-items-start`, `.align-items-center`, `.align-items-end`, `.align-items-stretch`, `.align-items-md-center`, `.align-items-md-end`, `.align-items-lg-center`, `.align-self-start`, `.align-self-stretch`, `.align-self-md-auto`, `.align-self-lg-auto`, `.gap-1`–`.gap-4`, `.gap-sm-3`, `.gap-xl-1`.
- **Position, Sizing, Image & Overflow**: `.sticky-top`, `.sticky-lg-top`, `.position-relative`, `.position-absolute`, `.position-fixed`, `.top-0`, `.bottom-0`, `.end-0`, `.start-100`, `.translate-middle`, `.w-100`, `.h-100`, `.img-fluid`, `.object-fit-cover`, `.overflow-auto`, `.overflow-hidden`, `.overflow-x-auto`, `.overflow-y-hidden`.
- **Spacing, Borders, Radius & Shadows**: Hệ thống `.p-*` / `.px-*` / `.py-*` / `.pt-*` / `.pb-*` / `.ps-*` / `.pe-*` và `.m-auto` / `.mx-auto` / `.mt-*` / `.mb-*` / `.ms-*` / `.me-*` / `.mt-auto` đa điểm gãy; `.border`, `.border-0`, `.border-top`, `.border-bottom`, `.border-start`, `.border-start-0`, `.border-end-0`, `.border-3`, `.border-primary`, `.border-secondary`, `.border-secondary-subtle`, `.border-light-subtle`, `.border-opacity-10`, `.border-opacity-25`; `.rounded-3`, `.rounded-4`, `.rounded-top-4`, `.rounded-pill`, `.rounded-start-pill`, `.rounded-end-pill`, `.rounded-circle`; `.shadow`, `.shadow-sm`.
- **Colors & Opacity**: `.bg-white`, `.bg-light`, `.bg-primary`, `.bg-warning`, `.bg-danger`, `.bg-secondary`, `.text-primary`, `.text-secondary-emphasis`, `.text-warning`, `.text-danger`, `.text-dark`, `.text-light`, `.text-white`, `.text-muted`, `.text-opacity-50`, `.text-opacity-75`, `.opacity-50`, `.opacity-75`.
