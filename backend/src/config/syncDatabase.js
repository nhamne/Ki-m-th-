require('dotenv').config();
const { sequelize } = require('./database');

/**
 * Chỉ kiểm tra kết nối SQL Server.
 * KHÔNG dùng sequelize.sync() vì schema đã được định nghĩa qua db.sql.
 * Chạy db.sql trong SSMS để tạo/cập nhật bảng.
 */
const checkConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối SQL Server thành công!');
    console.log('ℹ️  Schema được quản lý bởi db.sql');
    console.log('ℹ️  Chạy db.sql trong SSMS để tạo / cập nhật bảng.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Kết nối SQL Server thất bại:', error.message);
    console.error('   Kiểm tra lại .env: DB_SERVER, DB_NAME, DB_USER, DB_PASSWORD');
    process.exit(1);
  }
};

checkConnection();
