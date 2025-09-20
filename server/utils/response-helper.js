/**
 * API响应格式化工具
 * @description: 统一API响应格式
 */

/**
 * 成功响应
 * @param {*} data - 响应数据
 * @param {string} message - 响应消息
 * @param {number} code - 业务状态码
 * @returns {Object} 格式化的响应对象
 */
const success = (data = null, message = 'success', code = 200) => {
  return {
    code,
    message,
    data,
    timestamp: Date.now()
  };
};

/**
 * 错误响应
 * @param {string} message - 错误消息
 * @param {number} code - 业务状态码
 * @param {*} data - 错误详情数据
 * @returns {Object} 格式化的错误响应对象
 */
const error = (message = 'error', code = 400, data = null) => {
  return {
    code,
    message,
    data,
    timestamp: Date.now()
  };
};

/**
 * 分页响应
 * @param {Array} items - 数据列表
 * @param {Object} pagination - 分页信息
 * @param {string} message - 响应消息
 * @returns {Object} 格式化的分页响应对象
 */
const paginated = (items = [], pagination = {}, message = 'success') => {
  const {
    page = 1,
    limit = 20,
    total = 0,
    totalPages = 0
  } = pagination;

  return {
    code: 200,
    message,
    data: {
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total),
        totalPages: parseInt(totalPages)
      }
    },
    timestamp: Date.now()
  };
};

/**
 * 创建成功响应
 * @param {*} data - 创建的数据
 * @param {string} message - 响应消息
 * @returns {Object} 格式化的创建成功响应对象
 */
const created = (data = null, message = '创建成功') => {
  return {
    code: 201,
    message,
    data,
    timestamp: Date.now()
  };
};

/**
 * 无内容响应
 * @param {string} message - 响应消息
 * @returns {Object} 格式化的无内容响应对象
 */
const noContent = (message = '操作成功') => {
  return {
    code: 204,
    message,
    data: null,
    timestamp: Date.now()
  };
};

/**
 * 验证错误响应
 * @param {Array} errors - 验证错误列表
 * @param {string} message - 错误消息
 * @returns {Object} 格式化的验证错误响应对象
 */
const validationError = (errors = [], message = '数据验证失败') => {
  return {
    code: 400,
    message,
    data: {
      errors: errors.map(err => ({
        field: err.field || err.path,
        message: err.message,
        value: err.value
      }))
    },
    timestamp: Date.now()
  };
};

/**
 * 未授权响应
 * @param {string} message - 错误消息
 * @returns {Object} 格式化的未授权响应对象
 */
const unauthorized = (message = '未授权访问') => {
  return {
    code: 401,
    message,
    data: null,
    timestamp: Date.now()
  };
};

/**
 * 禁止访问响应
 * @param {string} message - 错误消息
 * @returns {Object} 格式化的禁止访问响应对象
 */
const forbidden = (message = '禁止访问') => {
  return {
    code: 403,
    message,
    data: null,
    timestamp: Date.now()
  };
};

/**
 * 资源不存在响应
 * @param {string} message - 错误消息
 * @returns {Object} 格式化的资源不存在响应对象
 */
const notFound = (message = '资源不存在') => {
  return {
    code: 404,
    message,
    data: null,
    timestamp: Date.now()
  };
};

/**
 * 服务器错误响应
 * @param {string} message - 错误消息
 * @param {*} data - 错误详情（仅开发环境）
 * @returns {Object} 格式化的服务器错误响应对象
 */
const serverError = (message = '服务器内部错误', data = null) => {
  const response = {
    code: 500,
    message,
    data: null,
    timestamp: Date.now()
  };

  // 仅在开发环境显示错误详情
  if (process.env.NODE_ENV === 'development' && data) {
    response.data = {
      error: data.message || data,
      stack: data.stack
    };
  }

  return response;
};

/**
 * 发送成功响应
 * @param {Object} res - Express响应对象
 * @param {*} data - 响应数据
 * @param {string} message - 响应消息
 * @param {number} code - 业务状态码
 */
const sendSuccess = (res, data = null, message = 'success', code = 200) => {
  res.status(200).json(success(data, message, code));
};

/**
 * 发送错误响应
 * @param {Object} res - Express响应对象
 * @param {string} message - 错误消息
 * @param {number} statusCode - HTTP状态码
 * @param {number} businessCode - 业务状态码
 * @param {*} data - 错误详情数据
 */
const sendError = (res, message = 'error', statusCode = 400, businessCode = null, data = null) => {
  const code = businessCode || statusCode;
  res.status(statusCode).json(error(message, code, data));
};

/**
 * 发送分页响应
 * @param {Object} res - Express响应对象
 * @param {Array} items - 数据列表
 * @param {Object} pagination - 分页信息
 * @param {string} message - 响应消息
 */
const sendPaginated = (res, items = [], pagination = {}, message = 'success') => {
  res.status(200).json(paginated(items, pagination, message));
};

module.exports = {
  success,
  error,
  paginated,
  created,
  noContent,
  validationError,
  unauthorized,
  forbidden,
  notFound,
  serverError,
  sendSuccess,
  sendError,
  sendPaginated
};