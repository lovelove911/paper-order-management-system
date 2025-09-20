/**
 * 日志记录中间件
 * @description: HTTP请求日志记录
 */

const logger = require('../utils/logger');

/**
 * 请求日志中间件
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const loggingMiddleware = (req, res, next) => {
  const startTime = Date.now();

  // 记录请求基本信息
  const requestInfo = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent') || 'Unknown',
    contentType: req.get('Content-Type') || 'Unknown',
    contentLength: req.get('Content-Length') || 0
  };

  // 开发环境记录请求体（敏感信息除外）
  if (process.env.NODE_ENV === 'development' && req.body) {
    const sanitizedBody = sanitizeRequestBody(req.body);
    if (Object.keys(sanitizedBody).length > 0) {
      requestInfo.body = sanitizedBody;
    }
  }

  // 记录请求开始
  logger.info(`Request started: ${req.method} ${req.originalUrl}`, requestInfo);

  // 监听响应完成事件
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const responseInfo = {
      statusCode: res.statusCode,
      contentLength: res.get('Content-Length') || 0,
      duration: `${duration}ms`
    };

    // 根据状态码选择日志级别
    let logLevel = 'info';
    if (res.statusCode >= 400 && res.statusCode < 500) {
      logLevel = 'warn';
    } else if (res.statusCode >= 500) {
      logLevel = 'error';
    }

    logger[logLevel](
      `Request completed: ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`,
      { ...requestInfo, ...responseInfo }
    );

    // 记录慢请求
    if (duration > 1000) {
      logger.warn(`Slow request detected: ${req.method} ${req.originalUrl} - ${duration}ms`);
    }

    // 记录性能日志
    logger.performance(`${req.method} ${req.originalUrl}`, duration, {
      statusCode: res.statusCode,
      contentLength: res.get('Content-Length') || 0
    });
  });

  // 监听响应错误事件
  res.on('error', (error) => {
    const duration = Date.now() - startTime;
    logger.error(
      `Request error: ${req.method} ${req.originalUrl} - ${duration}ms`,
      { ...requestInfo, error: error.message }
    );
  });

  next();
};

/**
 * API访问日志中间件
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const apiLoggingMiddleware = (req, res, next) => {
  // 记录API访问
  logger.api(req, 'API Access');

  // 记录用户操作（如果有用户信息）
  if (req.user) {
    const action = `${req.method} ${req.route?.path || req.originalUrl}`;
    logger.business(req.user.id, action, 'API', req.originalUrl);
  }

  next();
};

/**
 * 敏感信息过滤
 * @param {Object} body - 请求体
 * @returns {Object} 过滤后的请求体
 */
const sanitizeRequestBody = (body) => {
  const sensitiveFields = [
    'password',
    'token',
    'secret',
    'key',
    'credential',
    'auth',
    'authorization'
  ];

  const sanitized = { ...body };

  Object.keys(sanitized).forEach(key => {
    const lowerKey = key.toLowerCase();
    if (sensitiveFields.some(field => lowerKey.includes(field))) {
      sanitized[key] = '[REDACTED]';
    }
  });

  return sanitized;
};

/**
 * 错误请求日志中间件
 * @param {Error} err - 错误对象
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const errorLoggingMiddleware = (err, req, res, next) => {
  // 记录错误详情
  const errorInfo = {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    body: sanitizeRequestBody(req.body || {}),
    params: req.params,
    query: req.query
  };

  logger.error(`Request error: ${err.message}`, errorInfo);

  // 记录安全相关错误
  if (err.name === 'UnauthorizedError' || err.name === 'ForbiddenError') {
    logger.security(err.name, req.ip, {
      url: req.originalUrl,
      userAgent: req.get('User-Agent')
    });
  }

  next(err);
};

module.exports = {
  loggingMiddleware,
  apiLoggingMiddleware,
  errorLoggingMiddleware,
  sanitizeRequestBody
};