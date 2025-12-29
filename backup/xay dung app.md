Xây dựng Web App Hệ thống đề xuất nhu cầu sử dụng thuốc cho Bệnh viện
Menubar: item 1 Quản trị, item2: Dự trù
1. Quản trị (Admin/Khoa Dược) dropdown:
- Thông tin đơn vị gồm bảng hiển thị các cột sau: Mã đơn vị, Tên đơn vị, Điện thoại, Địa chỉ, Loại đơn vị, Người liên hệ, Điện thoại liên hệ, Email liên hệ, Chức năng (Thêm, Sửa, Xóa)
- Tài khoản đơn vị gồm bảng hiển thị các cột sau: Tên đăng nhập, Mật khẩu, Tên đơn vị, Chức năng (Xóa mật khẩu, Sửa, Xóa tài khoản)
- Gói thầu kế hoạch gồm bảng hiển thị các cột sau: Kích hoạt (kiểu checkbox), Mã gói thầu (string), Tên gói thầu (string), Kiều gói thầu (dropdown: Biệt dược gốc, Generic, Đông y, Vị thuốc, Dược liệu, Vị thuốc kèm dạng bào chế, Dược liệu bán thành phẩm, Vaccin), thời gian dự trù (string), Dự trù từ ngày (date), Hiển thị giá kế hoạch (checkbox), Nhập giá đề nghị (checkbox), Hạn nộp dự trù, Chức năng ( xem chi tiết, Tải file mẫu, Nạp danh mục, Sửa, Xóa)
+ Khi click Tải file mâux sẽ tải về máy bảng danh mục thuốc như sau: 
. Đối với kiểu gói thầu Biệt dược gốc thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Tên thuốc, Hoạt chất, Hàm lượng, Dạng bào chế, Đường dùng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Generic thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Hoạt chất, Hàm lượng, Dạng bào chế, Đường dùng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Đông y thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Thành phần thuốc, Hàm lượng, Dạng bào chế, Đường dùng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Vị thuốc thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Tên vị thuốc, Tên khoa học, Bộ phận dùng, Phương pháp chế biến, Tiêu chuẩn chất lượng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Dược liệu thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Tên dược liệu, Tên khoa học, Bộ phận dùng, Phương pháp chế biến, Tiêu chuẩn chất lượng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Vị thuốc kèm dạng bào chế thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Tên vị thuốc, Tên khoa học, Bộ phận dùng, Phương pháp chế biến, Tiêu chuẩn chất lượng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Dược liệu bán thành phẩm thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Tên dược liệu, Tên khoa học, Bộ phận dùng, Phương pháp chế biến, Tiêu chuẩn chất lượng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
. Đối với kiểu gói thầu Vaccin thì hiển thị bảng gồm các cột: STT, STT Thông tư, Mã thuốc, Hoạt chất, Hàm lượng, Dạng bào chế, Đường dùng, Đơn vị tính, Nhóm TCKT, Giá kế hoạch, Số lượng
- Duyệt dự trù gồm bảng hiển thị các cột: Mã gói thầu, Tên gói thầu, Kiểu gói thầu, Số lượng đơn vị dự trù, Số lượng đơn vị đã nộp, Chức năng (Xem chi tiết, Tải danh mục)
2. item2: Dự trù (user) dropdown
- Nhập dự trù
Hiển thị bảng gồm các cột: Mã gói thầu, Tên gói thầu, Kiểu gói thầu, Số lượng sản phẩm dự trù, Tổng giá trị dự trù, Ngày hết hạn dự trù, Đã gửi báo cáo (ô checkbox), Thời điểm gửi, Phiên bản, Tình trạng duyệt, Ghi chú duyệt, Chức năng (Xem chi tiết, Gửi báo cáo). 
Hãy xây dựng web app trên nền tảng frontend (react.js), backend (next.js), xác thực next.js, database (postgreSQL, name: dutru_db, password: 123456). Lưu ý cần sử dụng thư viện làm việc với các bảng



