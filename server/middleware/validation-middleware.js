/**
 * 数据验证中间件
 * @description: 请求数据验证和参数校验中间件
 */

const { body, param, query, validationResult } = require('express-validator');
const responseHelper = require('../utils/response-helper');

/**
 * 处理验证结果
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json(responseHelper.error('请求参数验证失败', 400, {
      validation_errors: errorMessages
    }));
  }
  next();
};


/**
 * 订单验证规则
 */
const orderValidation = {
  create: [
    body('customer_wechat')
      .notEmpty()
      .withMessage('客户微信号不能为空')
      .isLength({ min: 1, max: 50 })
      .withMessage('客户微信号长度必须在1-50字符之间'),

    body('title')
      .notEmpty()
      .withMessage('论文标题不能为空')
      .isLength({ min: 1, max: 200 })
      .withMessage('论文标题长度必须在1-200字符之间'),

    body('type')
      .isIn(['undergraduate', 'master', 'doctor', 'journal', 'conference', 'other'])
      .withMessage('论文类型无效'),

    body('word_count')
      .optional()
      .isInt({ min: 0 })
      .withMessage('字数要求必须是非负整数'),

    body('quoted_price')
      .isFloat({ min: 0 })
      .withMessage('原价必须是非负数'),

    body('discount_amount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('优惠金额必须是非负数'),

    body('final_price')
      .isFloat({ min: 0 })
      .withMessage('最终价格必须是非负数'),

    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('优先级无效'),

    body('deadline')
      .optional()
      .isISO8601()
      .withMessage('截止时间格式无效'),

    handleValidationErrors
  ],

  update: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('订单ID必须是正整数'),

    body('title')
      .optional()
      .notEmpty()
      .withMessage('论文标题不能为空')
      .isLength({ min: 1, max: 200 })
      .withMessage('论文标题长度必须在1-200字符之间'),

    body('type')
      .optional()
      .isIn(['undergraduate', 'master', 'doctor', 'journal', 'conference', 'other'])
      .withMessage('论文类型无效'),

    body('word_count')
      .optional()
      .isInt({ min: 0 })
      .withMessage('字数要求必须是非负整数'),

    body('status')
      .optional()
      .isIn(['pending', 'confirmed', 'in_progress', 'review', 'revision', 'completed', 'delivered', 'cancelled'])
      .withMessage('订单状态无效'),

    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high', 'urgent'])
      .withMessage('优先级无效'),

    body('deadline')
      .optional()
      .isISO8601()
      .withMessage('截止时间格式无效'),

    handleValidationErrors
  ],

  updateStatus: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('订单ID必须是正整数'),

    body('status')
      .isIn(['pending', 'confirmed', 'in_progress', 'review', 'revision', 'completed', 'delivered', 'cancelled'])
      .withMessage('订单状态无效'),

    body('notes')
      .optional()
      .isLength({ max: 500 })
      .withMessage('备注长度不能超过500字符'),

    handleValidationErrors
  ]
};

/**
 * 收款验证规则
 */

/**
 * 支出验证规则
 */
const expenseValidation = {
  create: [
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('支出金额必须大于0'),

    body('expense_type')
      .isIn(['material_cost', 'service_fee', 'platform_fee', 'refund', 'other'])
      .withMessage('支出类型无效'),

    body('description')
      .notEmpty()
      .withMessage('支出描述不能为空')
      .isLength({ min: 1, max: 500 })
      .withMessage('支出描述长度必须在1-500字符之间'),

    body('expense_date')
      .isISO8601()
      .withMessage('支出日期格式无效'),

    body('payment_method')
      .isIn(['cash', 'alipay', 'wechat', 'bank_transfer', 'other'])
      .withMessage('支付方式无效'),

    body('category_id')
      .isInt({ min: 1 })
      .withMessage('支出分类ID必须是正整数'),

    body('order_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('订单ID必须是正整数'),

    handleValidationErrors
  ],

  approve: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('支出记录ID必须是正整数'),

    body('approved')
      .isBoolean()
      .withMessage('审批结果必须是布尔值'),

    handleValidationErrors
  ]
};

/**
 * 分页验证规则
 */
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('页码必须是正整数'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('每页数量必须在1-100之间'),

  query('sortBy')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('排序字段无效'),

  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('排序方向无效'),

  handleValidationErrors
];

/**
 * ID参数验证
 */
const idValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID必须是正整数'),

  handleValidationErrors
];

/**
 * 文件上传验证
 */
const fileValidation = {
  upload: [
    body('entityType')
      .optional()
      .isIn(['order', 'customer', 'expense', 'system'])
      .withMessage('关联实体类型无效'),

    body('entityId')
      .optional()
      .isInt({ min: 1 })
      .withMessage('关联实体ID必须是正整数'),

    body('category')
      .optional()
      .isLength({ max: 50 })
      .withMessage('文件分类长度不能超过50字符'),

    body('description')
      .optional()
      .isLength({ max: 500 })
      .withMessage('文件描述长度不能超过500字符'),

    handleValidationErrors
  ]
};

/**
 * 统计查询验证
 */
const statisticsValidation = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('开始日期格式无效'),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('结束日期格式无效'),

  query('type')
    .optional()
    .isIn(['daily', 'weekly', 'monthly', 'yearly'])
    .withMessage('统计类型无效'),

  handleValidationErrors
];

module.exports = {
  orderValidation,
  expenseValidation,
  paginationValidation,
  idValidation,
  fileValidation,
  statisticsValidation,
  handleValidationErrors
};