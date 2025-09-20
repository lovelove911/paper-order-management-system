/**
 * 错误处理中间件
 * @description: 统一处理应用程序错误
 */

const logger = require('../utils/logger');
const responseHelper = require('../utils/response-helper');
const { ValidationError, DatabaseError, ForeignKeyConstraintError } = require('sequelize');

/**
 * 错误处理中间件
 * @param {Error} err - 错误对象
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const errorHandler = (err, req, res, next) => {
  // 记录错误日志
  logger.error(`Error in ${req.method} ${req.originalUrl}: ${err.message}`, {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // 如果响应已发送，则传递给默认错误处理器
  if (res.headersSent) {
    return next(err);
  }

  // Sequelize验证错误
  if (err instanceof ValidationError) {
    const errors = err.errors.map(error => ({
      field: error.path,
      message: error.message,
      value: error.value
    }));

    return res.status(400).json(responseHelper.validationError(errors, '数据验证失败'));
  }

  // Sequelize外键约束错误
  if (err instanceof ForeignKeyConstraintError) {
    return res.status(400).json(
      responseHelper.error('关联数据不存在或不允许删除', 400)
    );
  }

  // Sequelize数据库错误
  if (err instanceof DatabaseError) {
    logger.error('Database error:', err);

    if (process.env.NODE_ENV === 'development') {
      return res.status(500).json(
        responseHelper.serverError('数据库操作失败', {
          error: err.message,
          sql: err.sql
        })
      );
    }

    return res.status(500).json(
      responseHelper.serverError('数据库操作失败')
    );
  }

  // JWT错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(
      responseHelper.unauthorized('无效的访问令牌')
    );
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(
      responseHelper.unauthorized('访问令牌已过期')
    );
  }

  // Multer文件上传错误
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json(
      responseHelper.error('文件大小超出限制', 400)
    );
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json(
      responseHelper.error('意外的文件字段', 400)
    );
  }

  // 业务逻辑错误
  if (err.name === 'BusinessError') {
    return res.status(400).json(
      responseHelper.error(err.message, err.code || 400)
    );
  }

  // 权限错误
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json(
      responseHelper.unauthorized(err.message || '未授权访问')
    );
  }

  // 禁止访问错误
  if (err.name === 'ForbiddenError') {
    return res.status(403).json(
      responseHelper.forbidden(err.message || '禁止访问')
    );
  }

  // 资源不存在错误
  if (err.name === 'NotFoundError') {
    return res.status(404).json(
      responseHelper.notFound(err.message || '资源不存在')
    );
  }

  // SyntaxError (通常是JSON解析错误)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json(
      responseHelper.error('请求体格式错误', 400)
    );
  }

  // 自定义HTTP错误
  if (err.status || err.statusCode) {
    const status = err.status || err.statusCode;
    const message = err.message || '请求处理失败';

    return res.status(status).json(
      responseHelper.error(message, status)
    );
  }

  // 默认服务器错误
  logger.error('Unhandled error:', err);

  // 开发环境返回详细错误信息
  if (process.env.NODE_ENV === 'development') {
    return res.status(500).json(
      responseHelper.serverError('服务器内部错误', {
        error: err.message,
        stack: err.stack
      })
    );
  }

  // 生产环境返回通用错误信息
  return res.status(500).json(
    responseHelper.serverError('服务器内部错误')
  );
};

/**
 * 404错误处理中间件
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`路径 ${req.originalUrl} 不存在`);
  error.status = 404;
  error.name = 'NotFoundError';
  next(error);
};

/**
 * 异步路由错误捕获包装器
 * @param {Function} fn - 异步路由处理函数
 * @returns {Function} 包装后的路由处理函数
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 创建业务错误
 * @param {string} message - 错误消息
 * @param {number} code - 错误代码
 * @returns {Error} 业务错误对象
 */
const createBusinessError = (message, code = 400) => {
  const error = new Error(message);
  error.name = 'BusinessError';
  error.code = code;
  return error;
};

/**
 * 创建未授权错误
 * @param {string} message - 错误消息
 * @returns {Error} 未授权错误对象
 */
const createUnauthorizedError = (message = '未授权访问') => {
  const error = new Error(message);
  error.name = 'UnauthorizedError';
  return error;
};

/**
 * 创建禁止访问错误
 * @param {string} message - 错误消息
 * @returns {Error} 禁止访问错误对象
 */
const createForbiddenError = (message = '禁止访问') => {
  const error = new Error(message);
  error.name = 'ForbiddenError';
  return error;
};

/**
 * 创建资源不存在错误
 * @param {string} message - 错误消息
 * @returns {Error} 资源不存在错误对象
 */
const createNotFoundError = (message = '资源不存在') => {
  const error = new Error(message);
  error.name = 'NotFoundError';
  return error;
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  createBusinessError,
  createUnauthorizedError,
  createForbiddenError,
  createNotFoundError
};