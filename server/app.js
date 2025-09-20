/**
 * 论文订单财务管理系统主应用程序
 * @author: Developer Team
 * @date: 2024-12-XX
 * @description: Express.js 应用程序入口文件
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
require('dotenv').config();

// 导入配置和工具
const logger = require('./utils/logger');
const { sequelize } = require('./models');
const responseHelper = require('./utils/response-helper');

// 导入路由
const orderRoutes = require('./routes/order-routes');
const expenseRoutes = require('./routes/expense-routes');
const fileRoutes = require('./routes/file-routes');
const statisticsRoutes = require('./routes/statistics-routes');
const systemRoutes = require('./routes/system-routes');

// 导入中间件
const { errorHandler, notFoundHandler } = require('./middleware/error-middleware');
const validationMiddleware = require('./middleware/validation-middleware');
const { loggingMiddleware } = require('./middleware/logging-middleware');

// 创建Express应用
const app = express();

// 基础中间件配置
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://code.jquery.com", "https://unpkg.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  }
}));

app.use(compression());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

// 解析中间件
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 日志中间件
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));
app.use(loggingMiddleware);

// 静态文件服务
app.use('/static', express.static(path.join(__dirname, '../public/static'), {
  maxAge: '1d',
  etag: true,
  lastModified: true
}));

app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  maxAge: '1h',
  etag: true
}));

// API路由
const apiPrefix = process.env.API_PREFIX || '/api/v1';

app.use(apiPrefix + '/orders', orderRoutes);
app.use(apiPrefix + '/expenses', expenseRoutes);
app.use(apiPrefix + '/files', fileRoutes);
app.use(apiPrefix + '/statistics', statisticsRoutes);
app.use(apiPrefix, systemRoutes);

// 健康检查端点
app.get('/health', (req, res) => {
  res.json(responseHelper.success({
    status: 'healthy',
    timestamp: Date.now(),
    version: process.env.npm_package_version || '1.0.0',
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV,
    database: 'connected' // TODO: 实际检查数据库连接状态
  }, '系统运行正常'));
});

// 主页路由
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// API文档路由（开发环境）
if (process.env.NODE_ENV === 'development' && process.env.ENABLE_API_DOCS === 'true') {
  app.get('/api-docs', (req, res) => {
    res.redirect('/static/api-docs.html');
  });
}

// 404处理
app.use('*', (req, res) => {
  if (req.originalUrl.startsWith('/api/')) {
    res.status(404).json(responseHelper.error('API端点不存在', 404));
  } else {
    res.status(404).sendFile(path.join(__dirname, '../public/404.html'));
  }
});

// 错误处理中间件
app.use(errorHandler);

// 数据库连接和服务器启动
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

async function startServer() {
  try {
    // 测试数据库连接
    await sequelize.authenticate();
    logger.info('数据库连接成功');

    // 同步数据库模型（开发环境）
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('数据库模型同步完成');
    }

    // 启动服务器
    const server = app.listen(PORT, HOST, () => {
      logger.info(`服务器启动成功: http://${HOST}:${PORT}`);
      logger.info(`环境: ${process.env.NODE_ENV}`);
      logger.info(`API前缀: ${apiPrefix}`);
    });

    // 优雅关闭处理
    const gracefulShutdown = async (signal) => {
      logger.info(`收到 ${signal} 信号，开始优雅关闭...`);

      server.close(async () => {
        logger.info('HTTP服务器已关闭');

        try {
          await sequelize.close();
          logger.info('数据库连接已关闭');
        } catch (error) {
          logger.error('关闭数据库连接失败:', error);
        }

        process.exit(0);
      });

      // 强制关闭超时
      setTimeout(() => {
        logger.error('强制关闭服务器');
        process.exit(1);
      }, 10000);
    };

    // 注册信号处理器
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // 未捕获异常处理
    process.on('uncaughtException', (error) => {
      logger.error('未捕获的异常:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('未处理的Promise拒绝:', reason);
      console.error('Promise:', promise);
      process.exit(1);
    });

  } catch (error) {
    logger.error('服务器启动失败:', error);
    process.exit(1);
  }
}

// 启动服务器
if (require.main === module) {
  startServer();
}

module.exports = app;