Hướng dẫn xây dựng một module trong ứng dụng laravel
Bước 1: Dựa vào cấu trúc database để tạo model
Bước 2: Tạo Controller trống
Bước 3: Tạo Route trong file routes/web.php liên kết đến controller vừa tạo
Bước 4: Hoàn thiện code cho controller vừa tạo
Bước 5: Xây dựng view theo cấu trúc 2 file:
- admin/modules/{module_name}/index.blade.php (file hiển thị danh sách dữ liệu)
- admin/modules/{module_name}/createOrEdit.blade.php (file dùng để thêm hoặc sửa bản ghi)
- Extend từ layout admin.layouts.main (Sử dụng giao diện Admin LTE 3 Bootstrap 4)
- Sử dụng các Blade Input Component đã tạo sẵn
- Sử dụng DataTable để hiển thị dữ liệu một cách trực quan hơn
