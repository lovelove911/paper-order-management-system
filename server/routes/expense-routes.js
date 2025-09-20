/**
 * 支出记录路由
 * @description: 支出相关的API路由定义
 */

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const responseHelper = require('../utils/response-helper');
const { asyncHandler } = require('../middleware/error-middleware');
const { Expense, Order, FinanceCategory } = require('../models');

/**
 * 获取支出记录列表
 * GET /expenses
 */
router.get('/', asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    orderId = '',
    status = '',
    type = '',
    categoryId = '',
    startDate = '',
    endDate = ''
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const where = {};

  if (orderId) where.order_id = orderId;
  if (status) where.status = status;
  if (type) where.expense_type = type;
  if (categoryId) where.category_id = categoryId;

  if (startDate && endDate) {
    where.expense_date = {
      [Op.between]: [startDate, endDate]
    };
  }

  const { count, rows } = await Expense.findAndCountAll({
    where,
    include: [
      {
        model: Order,
        as: 'order',
        attributes: ['id', 'order_number', 'title']
      },
      {
        model: FinanceCategory,
        as: 'category',
        attributes: ['id', 'name']
      }
    ],
    limit: parseInt(limit),
    offset,
    order: [['expense_date', 'DESC']]
  });

  const pagination = {
    page: parseInt(page),
    limit: parseInt(limit),
    total: count,
    totalPages: Math.ceil(count / parseInt(limit))
  };

  res.json(responseHelper.paginated(rows, pagination));
}));

/**
 * 创建支出记录
 * POST /expenses
 */
router.post('/', asyncHandler(async (req, res) => {
  const expenseData = {
    ...req.body,
    created_by: req.user?.name || 'system'
  };

  const expense = await Expense.create(expenseData, {
    ip: req.ip
  });

  logger.api(req, `Expense created: ${expense.id}`);
  res.status(201).json(responseHelper.created(expense, '支出记录创建成功'));
}));

/**
 * 审批支出
 * PATCH /expenses/:id/approve
 */
router.patch('/:id/approve', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { approved } = req.body;

  const expense = await Expense.findByPk(id);
  if (!expense) {
    return res.status(404).json(responseHelper.notFound('支出记录不存在'));
  }

  if (expense.status !== 'pending') {
    return res.status(400).json(responseHelper.error('只能审批待处理的支出记录'));
  }

  const approver = req.user?.name || 'system';
  
  if (approved) {
    await expense.approve(approver);
    logger.api(req, `Expense approved: ${id}`);
    res.json(responseHelper.success(expense, '支出审批通过'));
  } else {
    await expense.reject(approver);
    logger.api(req, `Expense rejected: ${id}`);
    res.json(responseHelper.success(expense, '支出审批拒绝'));
  }
}));

module.exports = router;