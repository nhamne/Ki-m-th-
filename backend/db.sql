-- ============================================================
-- FILE: db.sql
-- Mô tả: Tạo toàn bộ schema CSDL cho Hệ thống Thi Online
-- Database: SQL Server
-- Ngày tạo: 2026-03-19
-- ============================================================


USE master;
GO

-- Tạo database nếu chưa tồn tại
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'OnlineExamDBKT')
BEGIN
    CREATE DATABASE OnlineExamDBKT
    COLLATE Vietnamese_CI_AS;
    PRINT 'Database OnlineExamDBKT created.';
END
GO

USE OnlineExamDBKT;
GO
-- ============================================================
-- XÓA BẢNG NẾU ĐÃ TỒN TẠI (theo thứ tự phụ thuộc ngược)
-- ============================================================

-- 1. Cắt đứt tham chiếu vòng giữa Users và Classes trước
IF OBJECT_ID('dbo.FK_Classes_Teacher', 'F') IS NOT NULL
    ALTER TABLE dbo.Classes DROP CONSTRAINT FK_Classes_Teacher;
    
IF OBJECT_ID('dbo.FK_Users_Classes', 'F') IS NOT NULL
    ALTER TABLE dbo.Users DROP CONSTRAINT FK_Users_Classes;

-- 2. Sau đó mới xóa các bảng như bình thường
IF OBJECT_ID('dbo.Student_Answers', 'U') IS NOT NULL DROP TABLE dbo.Student_Answers;
IF OBJECT_ID('dbo.Student_Results', 'U') IS NOT NULL DROP TABLE dbo.Student_Results;
IF OBJECT_ID('dbo.Exam_Sessions',   'U') IS NOT NULL DROP TABLE dbo.Exam_Sessions;
IF OBJECT_ID('dbo.Exam_Questions',  'U') IS NOT NULL DROP TABLE dbo.Exam_Questions;
IF OBJECT_ID('dbo.Answers',         'U') IS NOT NULL DROP TABLE dbo.Answers;
IF OBJECT_ID('dbo.Exams',           'U') IS NOT NULL DROP TABLE dbo.Exams;
IF OBJECT_ID('dbo.Question_Bank',   'U') IS NOT NULL DROP TABLE dbo.Question_Bank;
IF OBJECT_ID('dbo.Users',           'U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Classes',         'U') IS NOT NULL DROP TABLE dbo.Classes;
GO


-- ============================================================
-- 1. BẢNG Classes (Lớp học)
-- Tạo trước, CHƯA có FK teacher_id → Users (circular dependency)
-- FK sẽ được thêm sau khi tạo xong bảng Users.
-- ============================================================
CREATE TABLE dbo.Classes (
    id          INT             NOT NULL IDENTITY(1,1),
    class_name  NVARCHAR(100)   NOT NULL,
    teacher_id  INT             NULL,           -- FK đến Users, thêm sau
    created_at  DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at  DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Classes PRIMARY KEY (id),
    CONSTRAINT UQ_Classes_ClassName UNIQUE (class_name)
);
GO

PRINT '✅ Table Classes created.';
GO


-- ============================================================
-- 2. BẢNG Users (Người dùng)
-- ============================================================
CREATE TABLE dbo.Users (
    id          INT             NOT NULL IDENTITY(1,1),
    username    VARCHAR(50)     NOT NULL,
    password    VARCHAR(255)    NOT NULL,
    full_name   NVARCHAR(100)   NOT NULL,
    role        VARCHAR(20)     NOT NULL        -- 'Teacher' | 'Student' | 'Admin'
                    CONSTRAINT CHK_Users_Role CHECK (role IN ('Teacher', 'Student', 'Admin')),
    class_id    INT             NULL,           -- Chỉ có giá trị nếu role = 'Student'
    created_at  DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at  DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Users        PRIMARY KEY (id),
    CONSTRAINT UQ_Users_Username UNIQUE (username),
    CONSTRAINT FK_Users_Classes FOREIGN KEY (class_id)
        REFERENCES dbo.Classes(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);
GO

PRINT '✅ Table Users created.';
GO


-- ============================================================
-- Thêm FK teacher_id vào bảng Classes (circular dependency resolved)
-- ============================================================
ALTER TABLE dbo.Classes
    ADD CONSTRAINT FK_Classes_Teacher
        FOREIGN KEY (teacher_id) REFERENCES dbo.Users(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION;
GO

PRINT '✅ FK Classes.teacher_id → Users added.';
GO


-- ============================================================
-- 3. BẢNG Question_Bank (Ngân hàng câu hỏi)
-- ============================================================
CREATE TABLE dbo.Question_Bank (
    id          INT             NOT NULL IDENTITY(1,1),
    teacher_id  INT             NOT NULL,
    content     NVARCHAR(MAX)   NOT NULL,
    type        VARCHAR(20)     NOT NULL
                    CONSTRAINT CHK_QB_Type  CHECK (type IN ('MultipleChoice', 'Essay')),
    level       NVARCHAR(30)    NOT NULL
                    CONSTRAINT CHK_QB_Level CHECK (level IN (
                        N'Nhận biết', N'Thông hiểu', N'Vận dụng', N'Vận dụng cao'
                    )),
    subject     NVARCHAR(100)   NOT NULL,
    chapter     NVARCHAR(100)   NULL,
    created_at  DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at  DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Question_Bank    PRIMARY KEY (id),
    CONSTRAINT FK_QB_Teacher        FOREIGN KEY (teacher_id)
        REFERENCES dbo.Users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);
GO

PRINT '✅ Table Question_Bank created.';
GO


-- ============================================================
-- 4. BẢNG Answers (Đáp án của câu hỏi - phương án A, B, C, D)
-- ============================================================
CREATE TABLE dbo.Answers (
    id          INT             NOT NULL IDENTITY(1,1),
    question_id INT             NOT NULL,
    content     NVARCHAR(MAX)   NOT NULL,
    is_correct  BIT             NOT NULL DEFAULT 0,     -- 0 = false, 1 = true
    created_at  DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at  DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Answers           PRIMARY KEY (id),
    CONSTRAINT FK_Answers_Question  FOREIGN KEY (question_id)
        REFERENCES dbo.Question_Bank(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);
GO

PRINT '✅ Table Answers created.';
GO


-- ============================================================
-- 5. BẢNG Exams (Đề thi gốc)
-- ============================================================
CREATE TABLE dbo.Exams (
    id          INT             NOT NULL IDENTITY(1,1),
    teacher_id  INT             NOT NULL,
    title       NVARCHAR(255)   NOT NULL,
    subject     NVARCHAR(100)   NOT NULL,
    duration    INT             NOT NULL            -- Đơn vị: phút
                    CONSTRAINT CHK_Exams_Duration CHECK (duration > 0),
    status      VARCHAR(20)     NOT NULL DEFAULT 'Draft'
                    CONSTRAINT CHK_Exams_Status   CHECK (status IN ('Draft', 'Published')),
    created_at  DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at  DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Exams         PRIMARY KEY (id),
    CONSTRAINT FK_Exams_Teacher FOREIGN KEY (teacher_id)
        REFERENCES dbo.Users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);
GO

PRINT '✅ Table Exams created.';
GO


-- ============================================================
-- 6. BẢNG Exam_Questions (Chi tiết đề thi - bảng nối)
-- Khóa chính: (exam_id, question_id) → tránh thêm trùng câu hỏi
-- ============================================================
CREATE TABLE dbo.Exam_Questions (
    exam_id              INT             NOT NULL,
    question_id          INT             NOT NULL,
    order_index          INT             NOT NULL DEFAULT 0,
    auto_generate_config NVARCHAR(MAX)   NULL,   -- Lưu JSON cấu hình bốc câu hỏi tự động
    created_at           DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at           DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Exam_Questions        PRIMARY KEY (exam_id, question_id),
    CONSTRAINT FK_EQ_Exam               FOREIGN KEY (exam_id)
        REFERENCES dbo.Exams(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT FK_EQ_Question           FOREIGN KEY (question_id)
        REFERENCES dbo.Question_Bank(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);
GO

PRINT '✅ Table Exam_Questions created.';
GO


-- ============================================================
-- 7. BẢNG Exam_Sessions (Ca thi / Phòng thi)
-- ============================================================
CREATE TABLE dbo.Exam_Sessions (
    id                  INT             NOT NULL IDENTITY(1,1),
    teacher_id          INT             NOT NULL,
    exam_id             INT             NOT NULL,
    class_id            INT             NOT NULL,
    session_name        NVARCHAR(255)   NOT NULL,
    password            VARCHAR(50)     NULL,            -- Mật khẩu phòng thi
    start_time          DATETIME        NOT NULL,
    end_time            DATETIME        NOT NULL,
    shuffle_questions   BIT             NOT NULL DEFAULT 0,
    shuffle_answers     BIT             NOT NULL DEFAULT 0,
    anti_cheat          BIT             NOT NULL DEFAULT 0,
    show_result_after   BIT             NOT NULL DEFAULT 1,
    answers_visible     BIT             NOT NULL DEFAULT 1,
    explanations_visible BIT            NOT NULL DEFAULT 1,
    notes               NVARCHAR(MAX)   NULL,
    status              VARCHAR(20)     NOT NULL DEFAULT 'Pending'
                            CONSTRAINT CHK_ES_Status CHECK (status IN ('Pending', 'Ongoing', 'Completed')),
    created_at          DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at          DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Exam_Sessions     PRIMARY KEY (id),
    CONSTRAINT FK_ES_Teacher        FOREIGN KEY (teacher_id)
        REFERENCES dbo.Users(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT FK_ES_Exam           FOREIGN KEY (exam_id)
        REFERENCES dbo.Exams(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT FK_ES_Class          FOREIGN KEY (class_id)
        REFERENCES dbo.Classes(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT CHK_ES_Time          CHECK (end_time > start_time)
);
GO

PRINT '✅ Table Exam_Sessions created.';
GO


-- ============================================================
-- 8. BẢNG Student_Results (Tiến độ & Kết quả của từng sinh viên)
-- ============================================================
CREATE TABLE dbo.Student_Results (
    id              INT             NOT NULL IDENTITY(1,1),
    session_id      INT             NOT NULL,
    student_id      INT             NOT NULL,
    -- JSON lưu thứ tự câu hỏi & đáp án đã xáo trộn riêng cho SV này
    -- VD: [{"q_id":5,"answers":[3,1,4,2]},{"q_id":2,"answers":[8,7,6,9]}]
    paper_snapshot  NVARCHAR(MAX)   NOT NULL,
    start_time      DATETIME        NULL,
    submit_time     DATETIME        NULL,
    status          VARCHAR(20)     NOT NULL DEFAULT 'Doing'
                        CONSTRAINT CHK_SR_Status CHECK (status IN ('Doing', 'Submitted')),
    correct_count   INT             NOT NULL DEFAULT 0,
    score           FLOAT           NOT NULL DEFAULT 0,
    violation_count INT             NOT NULL DEFAULT 0,
    created_at      DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at      DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Student_Results   PRIMARY KEY (id),
    CONSTRAINT UQ_SR_Session_Student UNIQUE (session_id, student_id),  -- 1 SV chỉ thi 1 lần / ca
    CONSTRAINT FK_SR_Session        FOREIGN KEY (session_id)
        REFERENCES dbo.Exam_Sessions(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT FK_SR_Student        FOREIGN KEY (student_id)
        REFERENCES dbo.Users(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);
GO

PRINT '✅ Table Student_Results created.';
GO


-- ============================================================
-- 9. BẢNG Student_Answers (Chi tiết bài làm / Lưu nháp realtime)
-- Khóa chính: (student_id, session_id, question_id)
-- Khi SV đổi đáp án → UPDATE theo cụm khóa này
-- ============================================================
CREATE TABLE dbo.Student_Answers (
    student_id          INT             NOT NULL,
    session_id          INT             NOT NULL,
    question_id         INT             NOT NULL,
    selected_answer_id  INT             NULL,       -- NULL nếu chưa chọn / câu tự luận
    text_answer         NVARCHAR(MAX)   NULL,       -- Cho câu tự luận (Essay)
    created_at          DATETIME        NOT NULL DEFAULT GETDATE(),
    updated_at          DATETIME        NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Student_Answers   PRIMARY KEY (student_id, session_id, question_id),
    CONSTRAINT FK_SA_Student        FOREIGN KEY (student_id)
        REFERENCES dbo.Users(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT FK_SA_Session        FOREIGN KEY (session_id)
        REFERENCES dbo.Exam_Sessions(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT FK_SA_Question       FOREIGN KEY (question_id)
        REFERENCES dbo.Question_Bank(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT FK_SA_Answer         FOREIGN KEY (selected_answer_id)
        REFERENCES dbo.Answers(id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);
GO

PRINT '✅ Table Student_Answers created.';
GO


-- ============================================================
-- INDEX bổ sung để tối ưu truy vấn thường gặp
-- ============================================================

-- Lọc sinh viên theo lớp nhanh
CREATE INDEX IX_Users_ClassId
    ON dbo.Users(class_id);

-- Tìm câu hỏi theo môn học / chương
CREATE INDEX IX_QB_Subject
    ON dbo.Question_Bank(subject, chapter);

-- Tìm câu hỏi theo giáo viên
CREATE INDEX IX_QB_Teacher
    ON dbo.Question_Bank(teacher_id);

-- Tìm đề thi theo giáo viên + trạng thái
CREATE INDEX IX_Exams_Teacher_Status
    ON dbo.Exams(teacher_id, status);

-- Tìm ca thi đang diễn ra
CREATE INDEX IX_Sessions_Status_Time
    ON dbo.Exam_Sessions(status, start_time, end_time);

-- Lấy kết quả theo ca thi
CREATE INDEX IX_SR_SessionId
    ON dbo.Student_Results(session_id);

-- Lấy kết quả của 1 sinh viên
CREATE INDEX IX_SR_StudentId
    ON dbo.Student_Results(student_id);

-- Lấy bài làm theo ca thi (để chấm điểm)
CREATE INDEX IX_SA_Session_Student
    ON dbo.Student_Answers(session_id, student_id);

GO

PRINT '';
PRINT '============================================================';
PRINT '✅ Tất cả bảng & index đã được tạo thành công!';
PRINT '============================================================';
GO
