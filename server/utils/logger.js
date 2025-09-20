/**
 * 日志工具类
 * @description: 基于Winston的日志记录器
 */

const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');

// 日志级别
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// 日志颜色
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white'
};

winston.addColors(colors);

// 日志格式
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// 文件日志格式（不包含颜色）
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// 日志传输器配置
const transports = [];

// 控制台输出（开发环境）
if (process.env.NODE_ENV === 'development') {
  transports.push(
    new winston.transports.Console({
      level: process.env.LOG_LEVEL || 'debug',
      format: format
    })
  );
}

// 文件输出配置
const logsDir = path.join(__dirname, '../../logs');

// 通用日志文件
transports.push(
  new DailyRotateFile({
    filename: path.join(logsDir, 'app-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: process.env.LOG_MAX_SIZE || '20m',
    maxFiles: process.env.LOG_MAX_FILES || '14d',
    level: process.env.LOG_LEVEL || 'info',
    format: fileFormat
  })
);

// 错误日志文件
transports.push(
  new DailyRotateFile({
    filename: path.join(logsDir, 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: process.env.LOG_MAX_SIZE || '20m',
    maxFiles: process.env.LOG_MAX_FILES || '30d',
    level: 'error',
    format: fileFormat
  })
);

// HTTP访问日志
transports.push(
  new DailyRotateFile({
    filename: path.join(logsDir, 'access-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: process.env.LOG_MAX_SIZE || '20m',
    maxFiles: process.env.LOG_MAX_FILES || '14d',
    level: 'http',
    format: fileFormat
  })
);

// 创建日志器
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels,
  format,
  transports,
  exitOnError: false
});

// 扩展日志方法
logger.stream = {
  write: function(message) {
    logger.http(message.trim());
  }
};

/**
 * 记录数据库操作日志
 * @param {string} operation - 操作类型
 * @param {string} table - 表名
 * @param {*} data - 操作数据
 */
logger.database = (operation, table, data = null) => {
  const message = `Database ${operation} on ${table}`;
  if (data && process.env.NODE_ENV === 'development') {
    logger.debug(`${message}: ${JSON.stringify(data)}`);
  } else {
    logger.info(message);
  }
};

/**
 * 记录API请求日志
 * @param {Object} req - Express请求对象
 * @param {string} action - 操作描述
 */
logger.api = (req, action) => {
  const { method, originalUrl, ip, headers } = req;
  const userAgent = headers['user-agent'] || 'Unknown';
  const message = `API ${method} ${originalUrl} - ${action} - IP: ${ip} - UA: ${userAgent}`;
  logger.info(message);
};

/**
 * 记录业务操作日志
 * @param {string} userId - 用户ID
 * @param {string} action - 操作类型
 * @param {string} resource - 资源类型
 * @param {string} resourceId - 资源ID
 * @param {Object} details - 详细信息
 */
logger.business = (userId, action, resource, resourceId, details = {}) => {
  const message = `Business Log - User: ${userId}, Action: ${action}, Resource: ${resource}(${resourceId})`;
  if (Object.keys(details).length > 0) {
    logger.info(`${message}, Details: ${JSON.stringify(details)}`);
  } else {
    logger.info(message);
  }
};

/**
 * 记录文件操作日志
 * @param {string} operation - 操作类型
 * @param {string} filename - 文件名
 * @param {string} userId - 用户ID
 * @param {Object} details - 详细信息
 */
logger.file = (operation, filename, userId = 'system', details = {}) => {
  const message = `File ${operation}: ${filename} by ${userId}`;
  if (Object.keys(details).length > 0) {
    logger.info(`${message}, Details: ${JSON.stringify(details)}`);
  } else {
    logger.info(message);
  }
};

/**
 * 记录安全相关日志
 * @param {string} event - 安全事件
 * @param {string} ip - IP地址
 * @param {Object} details - 详细信息
 */
logger.security = (event, ip, details = {}) => {
  const message = `Security Event: ${event} from ${ip}`;
  if (Object.keys(details).length > 0) {
    logger.warn(`${message}, Details: ${JSON.stringify(details)}`);
  } else {
    logger.warn(message);
  }
};

/**
 * 记录性能日志
 * @param {string} operation - 操作名称
 * @param {number} duration - 耗时（毫秒）
 * @param {Object} metadata - 元数据
 */
logger.performance = (operation, duration, metadata = {}) => {
  const message = `Performance: ${operation} took ${duration}ms`;
  if (Object.keys(metadata).length > 0) {
    logger.info(`${message}, Metadata: ${JSON.stringify(metadata)}`);
  } else {
    logger.info(message);
  }
};

module.exports = logger;