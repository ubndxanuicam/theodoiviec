# theodoiviec

Ứng dụng theo dõi và đôn đốc công việc phục vụ UBND xã Núi Cấm.

## Chạy ứng dụng

Mở `index.html` bằng trình duyệt hoặc phục vụ thư mục này qua một web server tĩnh.

## Tính năng

- Sử dụng biểu trưng UBND xã Núi Cấm cho logo và favicon, với bảng màu theo nhận diện của biểu trưng.
- Chia dashboard thành Tổng quan, Quá hạn, Nhiệm vụ chuyên viên được giao và Kết quả xử lý văn bản của chuyên viên.
- Chọn thẻ chỉ số để mở nhanh danh sách tương ứng; tìm kiếm, lọc và sắp xếp nhiệm vụ.
- Tổng hợp văn bản quá hạn theo lãnh đạo, phòng/ngành và chuyên viên; chọn phòng/ngành hoặc chuyên viên để tra cứu chi tiết.
- Danh sách chia trang để dễ theo dõi; có thể xuất Excel theo bộ lọc hiện tại.
- Có giao diện sáng/tối và tự đồng bộ Google Sheets mỗi 30 giây.

## Cấu hình riêng tư

Dashboard đọc dữ liệu chỉ-đọc từ các trang tính Google Sheets được cấu hình bằng mã `gid`. ID bảng tính và mã trang tính là công khai; chủ sở hữu phải cho phép truy cập công khai.

Ứng dụng tự đồng bộ ngay khi mở và lặp lại mỗi 30 giây; có thể bấm “Cập nhật từ Google Sheet” để đồng bộ thủ công. Nút xuất Excel tạo tệp các nhiệm vụ quá hạn đang hiển thị theo bộ lọc; bấm tên chuyên viên trong bảng quá hạn để xuất riêng danh sách của người đó. Vì đây là ứng dụng phía trình duyệt, mọi dữ liệu trong sheet công khai có thể được bất kỳ ai truy cập. Không dùng cách này cho dữ liệu cá nhân, nội bộ hoặc bí mật; hãy dùng backend có xác thực nếu cần giữ sheet riêng tư.

`.gitignore` giúp bỏ qua các tệp cấu hình cục bộ, thông tin xác thực và tệp dữ liệu Excel/CSV. Đây không phải cơ chế xóa dữ liệu đã được commit hoặc thay thế việc rà soát trước khi phát hành.