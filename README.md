# theodoiviec

Ứng dụng theo dõi và đôn đốc công việc phục vụ UBND xã Núi Cấm.

## Chạy ứng dụng

Mở `index.html` bằng trình duyệt hoặc phục vụ thư mục này qua một web server tĩnh.

## Cấu hình riêng tư

Repository không chứa ID Google Sheet, tên các trang tính hoặc dữ liệu công việc. Các giá trị cấu hình và dữ liệu thực tế cần được cung cấp trong môi trường riêng; không đưa thông tin xác thực, dữ liệu cá nhân hoặc tài liệu nội bộ lên repository công khai.

`assets/js/config.js` hiện là cấu hình an toàn mặc định; bản công khai không bật đồng bộ Google Sheets. Dữ liệu có thể được nạp từ tệp Excel trong ứng dụng. Muốn bật đồng bộ, cần thiết kế cơ chế cấu hình riêng và kiểm soát quyền truy cập trước khi triển khai; không thêm ID bảng tính, tên trang tính hoặc giá trị riêng tư vào mã nguồn công khai.

`.gitignore` giúp bỏ qua các tệp cấu hình cục bộ, thông tin xác thực và tệp dữ liệu Excel/CSV. Đây không phải cơ chế xóa dữ liệu đã được commit hoặc thay thế việc rà soát trước khi phát hành.