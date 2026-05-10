-- ============================================================
-- FILE: data.sql
-- Mô tả: Dữ liệu mẫu cho Hệ thống Thi Online
-- Chạy sau db.sql
-- ============================================================

USE OnlineExamDBKT;
GO

SET NOCOUNT ON;       -- Tắt thông báo "X row(s) affected"
SET DATEFORMAT YMD;   -- Định dạng ngày nhất quán
GO


-- ============================================================
-- 1. DỮ LIỆU MẪU: Classes
-- Tạo lớp trước (teacher_id để NULL, cập nhật sau khi có Users)
-- ============================================================
INSERT INTO dbo.Classes (class_name, teacher_id) VALUES
    (N'D20CNPM1', NULL),
    (N'D20CNPM2', NULL),
    (N'D20KTPM1', NULL),
    (N'D21CNPM1', NULL),
    (N'D21CNTT1', NULL);
GO

PRINT '✅ Classes: 5 rows inserted.';
GO


-- ============================================================
-- 2. DỮ LIỆU MẪU: Users
-- Mật khẩu gốc: 'Password@123' → đã hash bằng bcrypt (12 rounds)
-- Hash dùng để test: $2b$12$K.V3RtKxX6oOq1G8V3kgCexqJfLkc7fRn7a3lVqnVqRmZdDPjMm3W
-- ⚠️ Trong production, hash thực tế từ bcrypt sẽ khác nhau mỗi lần
-- ============================================================
DECLARE @hash VARCHAR(255) = '$2a$12$kHw1Ua9IoFWmozTVw1Thye/e0oHtTrsIgvaPcimb1BVdxEF04uj0e';

INSERT INTO dbo.Users (username, password, full_name, role, class_id) VALUES
    -- Admins (class_id = NULL)
    ('admin',       @hash, N'Quản Trị Viên',          'Admin',   NULL),

    -- Giáo viên (class_id = NULL)
    ('gv_nguyenvan', @hash, N'Nguyễn Văn An',          'Teacher', NULL),
    ('gv_tranthib',  @hash, N'Trần Thị Bình',          'Teacher', NULL),
    ('gv_lehongc',   @hash, N'Lê Hồng Cường',          'Teacher', NULL),

    -- Sinh viên lớp D20CNPM1 (class_id = 1)
    ('sv_001',  @hash, N'Phạm Minh Đức',     'Student', 1),
    ('sv_002',  @hash, N'Nguyễn Thị Lan',    'Student', 1),
    ('sv_003',  @hash, N'Trần Văn Khánh',    'Student', 1),
    ('sv_004',  @hash, N'Lê Thị Hoa',        'Student', 1),
    ('sv_005',  @hash, N'Vũ Quốc Tuấn',      'Student', 1),

    -- Sinh viên lớp D20CNPM2 (class_id = 2)
    ('sv_006',  @hash, N'Đặng Thị Ngọc',     'Student', 2),
    ('sv_007',  @hash, N'Hoàng Văn Long',     'Student', 2),
    ('sv_008',  @hash, N'Phan Thị Mai',       'Student', 2),

    -- Sinh viên lớp D20KTPM1 (class_id = 3)
    ('sv_009',  @hash, N'Bùi Văn Nam',        'Student', 3),
    ('sv_010',  @hash, N'Đỗ Thị Phương',      'Student', 3),

    -- Sinh viên lớp D21CNPM1 (class_id = 4)
    ('sv_011',  @hash, N'Lý Văn Quân',        'Student', 4),
    ('sv_012',  @hash, N'Ngô Thị Thanh',      'Student', 4);
GO

PRINT '✅ Users: 16 rows inserted.';
GO


-- Cập nhật giáo viên chủ nhiệm cho từng lớp
-- GV Nguyễn Văn An (id=2) → D20CNPM1, D20CNPM2
-- GV Trần Thị Bình (id=3) → D20KTPM1
-- GV Lê Hồng Cường (id=4) → D21CNPM1, D21CNTT1
UPDATE dbo.Classes SET teacher_id = 2 WHERE id IN (1, 2);
UPDATE dbo.Classes SET teacher_id = 3 WHERE id = 3;
UPDATE dbo.Classes SET teacher_id = 4 WHERE id IN (4, 5);
GO

PRINT '✅ Classes.teacher_id updated.';
GO


-- ============================================================
-- 3. DỮ LIỆU MẪU: Question_Bank
-- Môn: Lập trình C++ & Cơ sở dữ liệu
-- ============================================================
INSERT INTO dbo.Question_Bank (teacher_id, content, type, level, subject, chapter) VALUES
-- ── Môn: Lập trình C++ ─────────────────────────────────────
(2, N'Trong C++, từ khóa nào dùng để khai báo một hằng số không thể thay đổi?',
    'MultipleChoice', N'Nhận biết', N'Lập trình C++', N'Chương 1: Tổng quan'),

(2, N'Đoạn code sau in ra gì?\n```\nint x = 5;\ncout << x++ << endl;\n```',
    'MultipleChoice', N'Thông hiểu', N'Lập trình C++', N'Chương 2: Biến và toán tử'),

(2, N'Vòng lặp nào sau đây LUÔN được thực hiện ít nhất một lần?',
    'MultipleChoice', N'Nhận biết', N'Lập trình C++', N'Chương 3: Cấu trúc điều khiển'),

(2, N'Trong lập trình hướng đối tượng C++, tính chất nào cho phép một lớp con kế thừa thuộc tính và phương thức của lớp cha?',
    'MultipleChoice', N'Nhận biết', N'Lập trình C++', N'Chương 5: OOP'),

(2, N'Phân biệt sự khác nhau giữa con trỏ (pointer) và tham chiếu (reference) trong C++. Cho ví dụ minh họa.',
    'Essay', N'Vận dụng cao', N'Lập trình C++', N'Chương 4: Con trỏ'),

(2, N'Kết quả của biểu thức `7 % 3` trong C++ là bao nhiêu?',
    'MultipleChoice', N'Nhận biết', N'Lập trình C++', N'Chương 2: Biến và toán tử'),

(2, N'Hàm `strlen()` trong C++ trả về kiểu dữ liệu gì?',
    'MultipleChoice', N'Thông hiểu', N'Lập trình C++', N'Chương 6: Xử lý chuỗi'),

(2, N'Độ phức tạp thời gian trung bình của thuật toán QuickSort là bao nhiêu?',
    'MultipleChoice', N'Vận dụng', N'Lập trình C++', N'Chương 8: Thuật toán sắp xếp'),

-- ── Môn: Cơ sở dữ liệu ────────────────────────────────────
(3, N'Mệnh đề nào trong SQL dùng để lọc kết quả sau khi GROUP BY?',
    'MultipleChoice', N'Nhận biết', N'Cơ sở dữ liệu', N'Chương 3: SQL nâng cao'),

(3, N'Dạng chuẩn nào (Normal Form) yêu cầu mọi thuộc tính không khóa phải phụ thuộc hàm đầy đủ vào toàn bộ khóa chính?',
    'MultipleChoice', N'Thông hiểu', N'Cơ sở dữ liệu', N'Chương 5: Chuẩn hóa'),

(3, N'Loại JOIN nào trả về tất cả các hàng từ bảng bên trái, kể cả khi không có hàng khớp ở bảng bên phải?',
    'MultipleChoice', N'Nhận biết', N'Cơ sở dữ liệu', N'Chương 3: SQL nâng cao'),

(3, N'Phân biệt giữa DELETE, TRUNCATE và DROP trong SQL Server. Trường hợp nào nên dùng lệnh nào?',
    'Essay', N'Vận dụng cao', N'Cơ sở dữ liệu', N'Chương 2: DDL & DML'),

(3, N'Index trong SQL Server có tác dụng gì? Nêu ưu và nhược điểm.',
    'Essay', N'Vận dụng', N'Cơ sở dữ liệu', N'Chương 6: Tối ưu hóa'),

(3, N'Transaction trong SQL Server đảm bảo tính chất nào sau đây?',
    'MultipleChoice', N'Thông hiểu', N'Cơ sở dữ liệu', N'Chương 7: Transaction'),

(3, N'Lệnh SQL nào dùng để tạo một Index trên cột `email` của bảng `Users`?',
    'MultipleChoice', N'Nhận biết', N'Cơ sở dữ liệu', N'Chương 6: Tối ưu hóa');
GO

PRINT '✅ Question_Bank: 15 rows inserted.';
GO


-- ============================================================
-- 4. DỮ LIỆU MẪU: Answers (Đáp án A, B, C, D)
-- ============================================================

-- Q1: Từ khóa khai báo hằng số trong C++ (đúng: const → id đáp án correct)
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(1, N'static',     0),
(1, N'const',      1),   -- ✅ Đúng
(1, N'final',      0),
(1, N'readonly',   0);

-- Q2: cout << x++ => in ra 5, x trở thành 6
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(2, N'4',    0),
(2, N'5',    1),   -- ✅ Đúng
(2, N'6',    0),
(2, N'Lỗi biên dịch', 0);

-- Q3: Vòng lặp thực hiện ít nhất 1 lần
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(3, N'for',        0),
(3, N'while',      0),
(3, N'do...while', 1),   -- ✅ Đúng
(3, N'foreach',    0);

-- Q4: Tính chất kế thừa OOP
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(4, N'Đóng gói (Encapsulation)',  0),
(4, N'Kế thừa (Inheritance)',     1),   -- ✅ Đúng
(4, N'Đa hình (Polymorphism)',     0),
(4, N'Trừu tượng (Abstraction)',   0);

-- Q5: Essay - không có đáp án trắc nghiệm (bỏ qua)

-- Q6: 7 % 3 = 1
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(6, N'0',   0),
(6, N'1',   1),   -- ✅ Đúng
(6, N'2',   0),
(6, N'3',   0);

-- Q7: strlen() trả về size_t
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(7, N'int',      0),
(7, N'char',     0),
(7, N'size_t',   1),   -- ✅ Đúng
(7, N'string',   0);

-- Q8: QuickSort trung bình O(n log n)
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(8, N'O(n)',          0),
(8, N'O(n log n)',    1),   -- ✅ Đúng
(8, N'O(n²)',         0),
(8, N'O(log n)',      0);

-- Q9 (CSDL): Lọc sau GROUP BY → HAVING
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(9, N'WHERE',   0),
(9, N'HAVING',  1),   -- ✅ Đúng
(9, N'FILTER',  0),
(9, N'ORDER BY', 0);

-- Q10: Dạng chuẩn 2NF
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(10, N'1NF', 0),
(10, N'2NF', 1),   -- ✅ Đúng
(10, N'3NF', 0),
(10, N'BCNF', 0);

-- Q11: LEFT JOIN
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(11, N'INNER JOIN',  0),
(11, N'RIGHT JOIN',  0),
(11, N'LEFT JOIN',   1),   -- ✅ Đúng
(11, N'FULL JOIN',   0);

-- Q12 & Q13: Essay - bỏ qua

-- Q14: Tính chất ACID của Transaction
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(14, N'Atomicity, Consistency, Isolation, Durability', 1),   -- ✅ Đúng
(14, N'Availability, Consistency, Integrity, Durability', 0),
(14, N'Atomicity, Concurrency, Isolation, Distribution', 0),
(14, N'Access, Control, Index, Data', 0);

-- Q15: Tạo Index
INSERT INTO dbo.Answers (question_id, content, is_correct) VALUES
(15, N'ADD INDEX idx ON Users(email)',                    0),
(15, N'CREATE INDEX idx_email ON Users(email)',           1),   -- ✅ Đúng
(15, N'BUILD INDEX idx_email ON Users(email)',            0),
(15, N'CREATE INDEX FOR email IN Users',                  0);
GO

PRINT '✅ Answers: Multiple rows inserted.';
GO


-- ============================================================
-- 5. DỮ LIỆU MẪU: Exams (Đề thi)
-- ============================================================
INSERT INTO dbo.Exams (teacher_id, title, subject, duration, status) VALUES
(2, N'Kiểm tra giữa kỳ - Lập trình C++',  N'Lập trình C++',   45, 'Published'),
(2, N'Thi cuối kỳ - Lập trình C++ - HK1', N'Lập trình C++',   90, 'Draft'),
(3, N'Kiểm tra 15 phút - Cơ sở dữ liệu',  N'Cơ sở dữ liệu',   15, 'Published'),
(3, N'Thi cuối kỳ - Cơ sở dữ liệu - HK1', N'Cơ sở dữ liệu',   90, 'Draft');
GO

PRINT '✅ Exams: 4 rows inserted.';
GO


-- ============================================================
-- 6. DỮ LIỆU MẪU: Exam_Questions (Gán câu hỏi vào đề)
-- ============================================================

-- Đề 1: Kiểm tra giữa kỳ C++ → Q1, Q2, Q3, Q4, Q6, Q7, Q8
INSERT INTO dbo.Exam_Questions (exam_id, question_id, order_index, auto_generate_config) VALUES
(1, 1, 1, NULL),
(1, 2, 2, NULL),
(1, 3, 3, NULL),
(1, 4, 4, NULL),
(1, 6, 5, NULL),
(1, 7, 6, NULL),
(1, 8, 7, NULL);

-- Đề 2: Thi cuối kỳ C++ → tất cả câu C++ gồm cả essay Q5
INSERT INTO dbo.Exam_Questions (exam_id, question_id, order_index, auto_generate_config) VALUES
(2, 1, 1, NULL),
(2, 2, 2, NULL),
(2, 3, 3, NULL),
(2, 4, 4, NULL),
(2, 5, 5, NULL),   -- Essay
(2, 6, 6, NULL),
(2, 7, 7, NULL),
(2, 8, 8, NULL);

-- Đề 3: Kiểm tra 15 phút CSDL → Q9, Q10, Q11, Q14, Q15
INSERT INTO dbo.Exam_Questions (exam_id, question_id, order_index, auto_generate_config) VALUES
(3, 9,  1, NULL),
(3, 10, 2, NULL),
(3, 11, 3, NULL),
(3, 14, 4, NULL),
(3, 15, 5, NULL);

-- Đề 4: Thi cuối kỳ CSDL → tất cả câu CSDL
INSERT INTO dbo.Exam_Questions (exam_id, question_id, order_index, auto_generate_config) VALUES
(4, 9,  1, NULL),
(4, 10, 2, NULL),
(4, 11, 3, NULL),
(4, 12, 4, NULL),   -- Essay
(4, 13, 5, NULL),   -- Essay
(4, 14, 6, NULL),
(4, 15, 7, NULL);
GO

PRINT '✅ Exam_Questions: Rows inserted.';
GO


-- ============================================================
-- 7. DỮ LIỆU MẪU: Exam_Sessions (Ca thi)
-- ============================================================
INSERT INTO dbo.Exam_Sessions
    (teacher_id, exam_id, class_id, session_name, password,
     start_time, end_time,
     shuffle_questions, shuffle_answers, anti_cheat, show_result_after,
     answers_visible, explanations_visible, notes, status)
VALUES
-- Ca 1: KT giữa kỳ C++ dành cho D20CNPM1 (đã hoàn thành)
(2, 1, 1,
 N'KT Giữa Kỳ C++ - D20CNPM1 - Ca 1',
 'cpp2026',
 '2026-03-10 07:30:00', '2026-03-10 08:30:00',
 1, 1, 1, 1, 1, 1, N'Ca thi chính thức', 'Completed'),

-- Ca 2: KT giữa kỳ C++ dành cho D20CNPM2 (đã hoàn thành)
(2, 1, 2,
 N'KT Giữa Kỳ C++ - D20CNPM2 - Ca 1',
 'cpp2026',
 '2026-03-10 09:00:00', '2026-03-10 10:00:00',
 1, 1, 1, 1, 1, 1, N'Ca thi thứ hai', 'Completed'),

-- Ca 3: KT 15 phút CSDL dành cho D20KTPM1 (đang diễn ra)
(3, 3, 3,
 N'KT 15p CSDL - D20KTPM1',
 'db2026',
 '2026-03-19 14:00:00', '2026-03-19 14:20:00',
 0, 0, 1, 0, 0, 0, N'Làm bài tự do', 'Ongoing'),

-- Ca 4: KT 15 phút CSDL dành cho D21CNPM1 (chờ mở)
(3, 3, 4,
 N'KT 15p CSDL - D21CNPM1',
 'db2026b',
 '2026-03-20 07:30:00', '2026-03-20 07:50:00',
 1, 1, 1, 1, 1, 1, N'Bật chống gian lận gắt gao', 'Pending');
GO

PRINT '✅ Exam_Sessions: 4 rows inserted.';
GO


-- ============================================================
-- 8. DỮ LIỆU MẪU: Student_Results (Kết quả thi)
-- paper_snapshot: JSON lưu thứ tự câu hỏi + đáp án đã xáo trộn
-- ============================================================

-- Ca 1 (session_id=1): D20CNPM1 - KT giữa kỳ C++
INSERT INTO dbo.Student_Results
    (session_id, student_id, paper_snapshot, start_time, submit_time, status, correct_count, score, violation_count)
VALUES
(1, 5,  -- sv_001 - Phạm Minh Đức
 N'[{"q_id":3,"answers":[9,11,12,10]},{"q_id":1,"answers":[2,1,4,3]},{"q_id":6,"answers":[18,17,20,19]},{"q_id":2,"answers":[6,5,8,7]},{"q_id":4,"answers":[13,16,15,14]},{"q_id":7,"answers":[21,24,23,22]},{"q_id":8,"answers":[26,25,28,27]}]',
 '2026-03-10 07:31:00', '2026-03-10 08:15:00',
 'Submitted', 6, 8.57, 0),

(1, 6,  -- sv_002 - Nguyễn Thị Lan
 N'[{"q_id":1,"answers":[1,2,3,4]},{"q_id":3,"answers":[10,9,11,12]},{"q_id":2,"answers":[5,7,8,6]},{"q_id":7,"answers":[22,21,24,23]},{"q_id":6,"answers":[17,18,19,20]},{"q_id":4,"answers":[14,13,16,15]},{"q_id":8,"answers":[25,26,27,28]}]',
 '2026-03-10 07:31:00', '2026-03-10 08:28:00',
 'Submitted', 5, 7.14, 1),

(1, 7,  -- sv_003 - Trần Văn Khánh
 N'[{"q_id":2,"answers":[8,6,7,5]},{"q_id":4,"answers":[16,14,13,15]},{"q_id":1,"answers":[3,1,2,4]},{"q_id":6,"answers":[19,20,17,18]},{"q_id":3,"answers":[12,10,9,11]},{"q_id":8,"answers":[27,25,26,28]},{"q_id":7,"answers":[23,24,21,22]}]',
 '2026-03-10 07:32:00', '2026-03-10 08:20:00',
 'Submitted', 7, 10.0, 0),

(1, 8,  -- sv_004 - Lê Thị Hoa
 N'[{"q_id":6,"answers":[20,18,19,17]},{"q_id":1,"answers":[4,2,3,1]},{"q_id":8,"answers":[28,26,25,27]},{"q_id":3,"answers":[11,9,12,10]},{"q_id":4,"answers":[15,13,14,16]},{"q_id":2,"answers":[7,5,8,6]},{"q_id":7,"answers":[24,22,21,23]}]',
 '2026-03-10 07:33:00', '2026-03-10 08:25:00',
 'Submitted', 4, 5.71, 2),

(1, 9,  -- sv_005 - Vũ Quốc Tuấn
 N'[{"q_id":4,"answers":[13,15,16,14]},{"q_id":8,"answers":[26,28,27,25]},{"q_id":3,"answers":[10,12,11,9]},{"q_id":7,"answers":[21,23,22,24]},{"q_id":1,"answers":[1,4,3,2]},{"q_id":2,"answers":[5,8,7,6]},{"q_id":6,"answers":[17,19,20,18]}]',
 '2026-03-10 07:30:00', '2026-03-10 08:10:00',
 'Submitted', 7, 10.0, 0);

-- Ca 2 (session_id=2): D20CNPM2 - KT giữa kỳ C++
INSERT INTO dbo.Student_Results
    (session_id, student_id, paper_snapshot, start_time, submit_time, status, correct_count, score, violation_count)
VALUES
(2, 10, -- sv_006 - Đặng Thị Ngọc
 N'[{"q_id":1,"answers":[2,4,1,3]},{"q_id":6,"answers":[19,17,18,20]},{"q_id":3,"answers":[9,11,10,12]},{"q_id":4,"answers":[14,16,13,15]},{"q_id":2,"answers":[6,8,5,7]},{"q_id":7,"answers":[22,24,21,23]},{"q_id":8,"answers":[25,27,28,26]}]',
 '2026-03-10 09:02:00', '2026-03-10 09:55:00',
 'Submitted', 5, 7.14, 0),

(2, 11, -- sv_007 - Hoàng Văn Long
 N'[{"q_id":7,"answers":[23,21,22,24]},{"q_id":2,"answers":[7,5,6,8]},{"q_id":8,"answers":[26,28,25,27]},{"q_id":1,"answers":[3,1,4,2]},{"q_id":6,"answers":[18,20,17,19]},{"q_id":3,"answers":[11,9,12,10]},{"q_id":4,"answers":[15,13,16,14]}]',
 '2026-03-10 09:01:00', '2026-03-10 09:50:00',
 'Submitted', 6, 8.57, 1),

(2, 12, -- sv_008 - Phan Thị Mai
 N'[{"q_id":3,"answers":[12,10,11,9]},{"q_id":8,"answers":[28,26,27,25]},{"q_id":4,"answers":[16,14,15,13]},{"q_id":2,"answers":[8,6,7,5]},{"q_id":1,"answers":[4,2,3,1]},{"q_id":7,"answers":[24,22,23,21]},{"q_id":6,"answers":[20,18,19,17]}]',
 '2026-03-10 09:00:00', '2026-03-10 09:45:00',
 'Submitted', 3, 4.29, 3);
GO

PRINT '✅ Student_Results: 8 rows inserted.';
GO


-- ============================================================
-- 9. DỮ LIỆU MẪU: Student_Answers (Chi tiết bài làm)
-- Chỉ điền cho SV đã Submitted, theo đáp án thực tế họ chọn
-- ============================================================

-- sv_001 (student_id=5), session_id=1: Đúng 6/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(5, 1, 1,  2, NULL),   -- Q1: chọn 'const' ✅
(5, 1, 2,  6, NULL),   -- Q2: chọn '5' ✅
(5, 1, 3, 11, NULL),   -- Q3: chọn 'do...while' ✅
(5, 1, 4, 14, NULL),   -- Q4: chọn 'Kế thừa' ✅
(5, 1, 6, 18, NULL),   -- Q6: chọn '1' ✅
(5, 1, 7, 23, NULL),   -- Q7: chọn 'size_t' ✅
(5, 1, 8, 27, NULL);   -- Q8: chọn 'O(n²)' ❌ (đúng là O(n log n))

-- sv_002 (student_id=6), session_id=1: Đúng 5/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(6, 1, 1,  2, NULL),   -- Q1: ✅
(6, 1, 2,  8, NULL),   -- Q2: chọn '6' ❌
(6, 1, 3, 11, NULL),   -- Q3: ✅
(6, 1, 4, 14, NULL),   -- Q4: ✅
(6, 1, 6, 18, NULL),   -- Q6: ✅
(6, 1, 7, 23, NULL),   -- Q7: ✅
(6, 1, 8, 27, NULL);   -- Q8: ❌

-- sv_003 (student_id=7), session_id=1: Đúng 7/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(7, 1, 1,  2, NULL),   -- ✅
(7, 1, 2,  6, NULL),   -- ✅
(7, 1, 3, 11, NULL),   -- ✅
(7, 1, 4, 14, NULL),   -- ✅
(7, 1, 6, 18, NULL),   -- ✅
(7, 1, 7, 23, NULL),   -- ✅
(7, 1, 8, 26, NULL);   -- Q8: chọn 'O(n log n)' ✅

-- sv_004 (student_id=8), session_id=1: Đúng 4/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(8, 1, 1,  1, NULL),   -- Q1: chọn 'static' ❌
(8, 1, 2,  6, NULL),   -- ✅
(8, 1, 3, 12, NULL),   -- Q3: chọn 'foreach' ❌
(8, 1, 4, 14, NULL),   -- ✅
(8, 1, 6, 18, NULL),   -- ✅
(8, 1, 7, 21, NULL),   -- Q7: chọn 'int' ❌
(8, 1, 8, 26, NULL);   -- ✅

-- sv_005 (student_id=9), session_id=1: Đúng 7/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(9, 1, 1,  2, NULL),   -- ✅
(9, 1, 2,  6, NULL),   -- ✅
(9, 1, 3, 11, NULL),   -- ✅
(9, 1, 4, 14, NULL),   -- ✅
(9, 1, 6, 18, NULL),   -- ✅
(9, 1, 7, 23, NULL),   -- ✅
(9, 1, 8, 26, NULL);   -- ✅

-- sv_006 (student_id=10), session_id=2: Đúng 5/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(10, 2, 1,  2, NULL),  -- ✅
(10, 2, 2,  8, NULL),  -- ❌
(10, 2, 3, 11, NULL),  -- ✅
(10, 2, 4, 14, NULL),  -- ✅
(10, 2, 6, 18, NULL),  -- ✅
(10, 2, 7, 23, NULL),  -- ✅
(10, 2, 8, 27, NULL);  -- ❌

-- sv_007 (student_id=11), session_id=2: Đúng 6/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(11, 2, 1,  2, NULL),  -- ✅
(11, 2, 2,  6, NULL),  -- ✅
(11, 2, 3, 11, NULL),  -- ✅
(11, 2, 4, 14, NULL),  -- ✅
(11, 2, 6, 17, NULL),  -- Q6: ❌
(11, 2, 7, 23, NULL),  -- ✅
(11, 2, 8, 26, NULL);  -- ✅

-- sv_008 (student_id=12), session_id=2: Đúng 3/7
INSERT INTO dbo.Student_Answers (student_id, session_id, question_id, selected_answer_id, text_answer) VALUES
(12, 2, 1,  1, NULL),  -- ❌
(12, 2, 2,  8, NULL),  -- ❌
(12, 2, 3,  9, NULL),  -- Q3: for ❌
(12, 2, 4, 14, NULL),  -- ✅
(12, 2, 6, 18, NULL),  -- ✅
(12, 2, 7, 21, NULL),  -- ❌
(12, 2, 8, 26, NULL);  -- ✅
GO

PRINT '✅ Student_Answers: Multiple rows inserted.';
GO


-- ============================================================
-- KIỂM TRA DỮ LIỆU
-- ============================================================
PRINT '';
PRINT '── Kiểm tra số lượng records ──────────────────────────────';

SELECT 'Classes'         AS [Table], COUNT(*) AS [Rows] FROM dbo.Classes        UNION ALL
SELECT 'Users',                      COUNT(*)            FROM dbo.Users           UNION ALL
SELECT 'Question_Bank',              COUNT(*)            FROM dbo.Question_Bank   UNION ALL
SELECT 'Answers',                    COUNT(*)            FROM dbo.Answers         UNION ALL
SELECT 'Exams',                      COUNT(*)            FROM dbo.Exams           UNION ALL
SELECT 'Exam_Questions',             COUNT(*)            FROM dbo.Exam_Questions  UNION ALL
SELECT 'Exam_Sessions',              COUNT(*)            FROM dbo.Exam_Sessions   UNION ALL
SELECT 'Student_Results',            COUNT(*)            FROM dbo.Student_Results UNION ALL
SELECT 'Student_Answers',            COUNT(*)            FROM dbo.Student_Answers;
GO

-- Xem bảng xếp hạng lớp D20CNPM1 - Ca 1
PRINT '';
PRINT '── Bảng điểm Ca 1 - D20CNPM1 ─────────────────────────────';
SELECT
    u.full_name     AS [Sinh viên],
    c.class_name    AS [Lớp],
    sr.correct_count AS [Đúng],
    sr.score        AS [Điểm],
    sr.violation_count AS [Vi phạm],
    sr.status       AS [Trạng thái]
FROM dbo.Student_Results sr
JOIN dbo.Users u  ON sr.student_id = u.id
JOIN dbo.Exam_Sessions es ON sr.session_id = es.id
JOIN dbo.Classes c ON u.class_id = c.id
WHERE sr.session_id = 1
ORDER BY sr.score DESC, sr.violation_count ASC;
GO

PRINT '';
PRINT '============================================================';
PRINT '✅ Tất cả dữ liệu mẫu đã được import thành công!';
PRINT '============================================================';
PRINT 'Tài khoản mẫu - Mật khẩu: Password@123';
PRINT '  Admin:   admin';
PRINT '  Teacher: gv_nguyenvan  |  gv_tranthib  |  gv_lehongc';
PRINT '  Student: sv_001 → sv_012';
GO
