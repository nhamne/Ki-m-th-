/**
 * Hệ thống hiện tại đang sử dụng CSDL SQL Server với cấu trúc phức tạp (được định nghĩa trong db.sql).
 * Do đó, dữ liệu mẫu đã được cung cấp sẵn một cách đầy đủ và chi tiết trong file data.sql.
 * 
 * Vui lòng làm theo các bước sau trong SQL Server Management Studio (SSMS) hoặc DataGrip:
 * 1. Chạy file backend/db.sql để xoá bảng cũ và tạo lại schema mới (nếu cần).
 * 2. Chạy file backend/data.sql để chèn dữ liệu mẫu (Admin, Giáo viên, Sinh viên, Ngân hàng câu hỏi, Đề thi, Kết quả...).
 */

console.log('✅ Chú ý: Việc seed dữ liệu mẫu qua NodeJS đã bị vô hiệu hóa.');
console.log('ℹ️  Để nhập dữ liệu mẫu đầy đủ, vui lòng chạy file `data.sql` trực tiếp trong SSMS.');
process.exit(0);
