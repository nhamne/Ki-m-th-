# 🎓 Online Exam System

Hệ thống thi trực tuyến với **React + Vite** (Frontend) và **Node.js + Express + SQL Server** (Backend).

## 📁 Cấu trúc thư mục

```
online-exam-system/
├── frontend/          ← React + Vite + Redux
└── backend/           ← Node.js + Express + MongoDB
```

## 🚀 Khởi chạy nhanh

### 1. Backend
```bash
cd backend
cp .env.example .env    # Cấu hình SQL Server: DB_SERVER, DB_NAME, DB_USER, DB_PASSWORD
npm install
npm run db:sync         # Tạo tất cả bảng trong SQL Server
npm run db:seed         # (Tùy chọn) Tạo dữ liệu mẫu
npm run dev             # Chạy trên http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env    # Cấu hình API URL
npm install
npm run dev             # Chạy trên http://localhost:5173
```

## 👥 Vai trò người dùng

| Vai trò | Quyền hạn |
|---------|-----------|
| **Admin** | Quản lý toàn bộ hệ thống, người dùng, môn học |
| **Giáo viên** | Tạo đề thi, ngân hàng câu hỏi, xem kết quả |
| **Học sinh** | Tham gia thi, xem kết quả cá nhân |

## 🔗 API Endpoints

| Module       | Endpoint              |
|--------------|-----------------------|
| Auth         | `/api/v1/auth`        |
| Users        | `/api/v1/users`       |
| Exams        | `/api/v1/exams`       |
| Questions    | `/api/v1/questions`   |
| Submissions  | `/api/v1/submissions` |
| Results      | `/api/v1/results`     |
| Subjects     | `/api/v1/subjects`    |

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite
- Redux Toolkit + React-Redux
- React Router v6
- React Hook Form
- Axios
- react-hot-toast

**Backend:**
- Node.js + Express
- **SQL Server + Sequelize ORM** (via `tedious` driver)
- JWT Authentication
- bcryptjs
- express-validator
- Winston Logger
