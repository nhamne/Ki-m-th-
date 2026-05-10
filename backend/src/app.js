require('dotenv').config();
const { Server } = require('socket.io');
const http = require('http');
const app = require('./config/express');
const { connectDB } = require('./config/database');
const logger = require('./utils/logger');

// Import models to register associations
require('./models');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Chỉ kiểm tra kết nối — KHÔNG gọi sequelize.sync()
  // Schema đã được tạo bằng db.sql chạy trong SSMS
  await connectDB();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: "*", // Or specific domain
      methods: ["GET", "POST", "PUT", "DELETE"]
    }
  });

  // Expose io globally
  app.set('io', io);

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);
    
    socket.on('join_teacher_room', (teacherId) => {
        socket.join(`teacher_${teacherId}`);
        logger.info(`Socket ${socket.id} joined teacher room: ${teacherId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  server.listen(PORT, () => {
    logger.info(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    logger.info(`📖 API: http://localhost:${PORT}/api/v1`);
    logger.info(`❤️  Health: http://localhost:${PORT}/health`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM received. Shutting down gracefully...');
    const { sequelize } = require('./config/database');
    server.close(async () => {
      await sequelize.close();
      logger.info('SQL Server connection closed.');
    });
  });
};

startServer();
