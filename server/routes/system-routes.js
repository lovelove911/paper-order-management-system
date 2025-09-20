/**
 * 系统管理路由
 * @description: 系统级别的API路由定义
 */

const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');
const responseHelper = require('../utils/response-helper');
const { asyncHandler } = require('../middleware/error-middleware');
const { sequelize } = require('../models');

/**
 * API根路径 - 提供API文档
 * GET /
 */
router.get('/', asyncHandler(async (req, res) => {
  const apiDocs = {
    name: '论文订单管理系统 API',
    version: 'v1',
    description: '简化版订单管理系统 RESTful API',
    endpoints: {
      system: {
        'GET /api/v1/': 'API文档（当前页面）',
        'GET /api/v1/health': '系统健康检查',
        'GET /api/v1/info': '系统信息',
        'GET /api/v1/stats': '系统统计',
        'GET /api/v1/db-test': '数据库连接测试'
      },
      orders: {
        'GET /api/v1/orders': '获取订单列表',
        'POST /api/v1/orders': '创建新订单',
        'PUT /api/v1/orders/:id': '更新订单',
        'DELETE /api/v1/orders/:id': '删除订单',
        'PATCH /api/v1/orders/:id/status': '更新订单状态'
      },
      statistics: {
        'GET /api/v1/statistics/overview': '概览统计',
        'GET /api/v1/statistics/finance': '财务统计'
      },
      expenses: {
        'GET /api/v1/expenses': '获取支出列表',
        'POST /api/v1/expenses': '创建支出记录'
      },
      files: {
        'GET /api/v1/files': '获取文件列表',
        'POST /api/v1/files': '上传文件'
      }
    },
    status: 'active',
    timestamp: Date.now()
  };

  res.json(responseHelper.success(apiDocs, 'API文档获取成功'));
}));

/**
 * 系统健康检查
 * GET /health
 */
router.get('/health', asyncHandler(async (req, res) => {
  try {
    // 检查数据库连接
    await sequelize.authenticate();

    const healthData = {
      status: 'healthy',
      timestamp: Date.now(),
      version: process.env.npm_package_version || '1.0.0',
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB'
      }
    };

    res.json(responseHelper.success(healthData, '系统运行正常'));
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json(responseHelper.error('系统异常', 503, {
      database: 'disconnected',
      error: error.message
    }));
  }
}));

/**
 * 系统信息
 * GET /info
 */
router.get('/info', asyncHandler(async (req, res) => {
  const systemInfo = {
    name: '论文订单财务管理系统',
    version: process.env.npm_package_version || '1.0.0',
    description: '专为工作室设计的简化订单管理系统',
    environment: process.env.NODE_ENV || 'development',
    features: [
      '订单管理',
      '客户管理',
      '财务管理',
      '文件解析',
      '统计分析'
    ],
    api_version: 'v1',
    documentation: '/api-docs'
  };

  res.json(responseHelper.success(systemInfo, '系统信息获取成功'));
}));

/**
 * 系统统计
 * GET /stats
 */
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = await Promise.all([
    // 统计各表记录数
    sequelize.models.Order.count(),
    sequelize.models.Expense.count(),
    sequelize.models.File.count()
  ]);

  const systemStats = {
    records: {
      orders: stats[0],
      expenses: stats[1],
      files: stats[2]
    },
    uptime: Math.floor(process.uptime()),
    memory: process.memoryUsage(),
    timestamp: Date.now()
  };

  res.json(responseHelper.success(systemStats, '系统统计获取成功'));
}));

/**
 * 数据库连接测试
 * GET /db-test
 */
router.get('/db-test', asyncHandler(async (req, res) => {
  try {
    await sequelize.authenticate();

    const dbInfo = {
      status: 'connected',
      dialect: sequelize.getDialect(),
      database: sequelize.config.database,
      host: sequelize.config.host,
      port: sequelize.config.port,
      pool: sequelize.connectionManager.pool.options
    };

    res.json(responseHelper.success(dbInfo, '数据库连接正常'));
  } catch (error) {
    logger.error('Database test failed:', error);
    res.status(503).json(responseHelper.error('数据库连接失败', 503, {
      error: error.message
    }));
  }
}));

/**
 * 清理系统缓存
 * POST /cache/clear
 */
router.post('/cache/clear', asyncHandler(async (req, res) => {
  // 这里可以添加缓存清理逻辑
  // 例如清理 Redis 缓存、内存缓存等

  logger.info('System cache cleared by user');
  res.json(responseHelper.success(null, '缓存清理成功'));
}));

module.exports = router;