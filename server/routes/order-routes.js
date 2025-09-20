/**
 * 订单管理路由
 * @description: 订单相关的API路由定义
 */

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const responseHelper = require('../utils/response-helper');
const { asyncHandler } = require('../middleware/error-middleware');
const { Order, Expense, OrderLog } = require('../models');

/**
 * 获取订单列表
 * GET /orders
 */
router.get('/', asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status = '',
    priority = '',
    customerId = '',
    assignee = '',
    keyword = '',
    startDate = '',
    endDate = '',
    sort = 'created_at',
    order = 'desc',
    overdue = '',
    deadlineBefore = ''
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const where = {};

  // 状态筛选
  if (status) {
    where.status = status;
  }

  // 优先级筛选
  if (priority) {
    where.priority = priority;
  }

  // 客户筛选
  if (customerId) {
    where.customer_id = customerId;
  }

  // 负责人筛选
  if (assignee) {
    where.assignee = assignee;
  }

  // 关键词搜索
  if (keyword) {
    where[Op.or] = [
      { title: { [Op.like]: `%${keyword}%` } },
      { order_number: { [Op.like]: `%${keyword}%` } },
      { type: { [Op.like]: `%${keyword}%` } }
    ];
  }

  // 日期范围筛选
  if (startDate && endDate) {
    where.created_at = {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    };
  }

  // 逾期订单筛选
  if (overdue === 'true') {
    where.deadline = {
      [Op.lt]: new Date()
    };
    // 逾期订单通常是未完成状态
    where.status = {
      [Op.in]: ['pending', 'confirmed', 'in_progress', 'review', 'revision']
    };
  }

  // 截止时间前筛选
  if (deadlineBefore) {
    where.deadline = {
      [Op.lt]: new Date(deadlineBefore)
    };
    // 即将到期的订单通常是未完成状态
    if (!status) {
      where.status = {
        [Op.in]: ['pending', 'confirmed', 'in_progress', 'review', 'revision']
      };
    }
  }

  const { count, rows } = await Order.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sort, order.toUpperCase()]],
    attributes: { exclude: ['deleted_at'] }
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
 * 获取紧急订单
 * GET /orders/urgent
 */
router.get('/urgent', asyncHandler(async (req, res) => {
  const urgentOrders = await Order.findUrgentOrders({
    limit: 20
  });

  res.json(responseHelper.success(urgentOrders, '紧急订单获取成功'));
}));

/**
 * 获取订单详情
 * GET /orders/:id
 */
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await Order.findByPk(id, {
    include: [
      {
        model: Expense,
        as: 'expenses',
        order: [['expense_date', 'DESC']]
      },
      {
        model: OrderLog,
        as: 'logs',
        limit: 20,
        order: [['created_at', 'DESC']]
      }
    ]
  });

  if (!order) {
    return res.status(404).json(responseHelper.notFound('订单不存在'));
  }

  res.json(responseHelper.success(order));
}));

/**
 * 创建订单
 * POST /orders
 */
router.post('/', asyncHandler(async (req, res) => {
  const orderData = req.body;

  const order = await Order.create(orderData, {
    ip: req.ip
  });

  logger.api(req, `Order created: ${order.id}`);
  res.status(201).json(responseHelper.created(order, '订单创建成功'));
}));

/**
 * 更新订单
 * PUT /orders/:id
 */
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const order = await Order.findByPk(id);
  if (!order) {
    return res.status(404).json(responseHelper.notFound('订单不存在'));
  }

  if (!order.canBeModified()) {
    return res.status(400).json(responseHelper.error('订单当前状态不允许修改'));
  }

  await order.update(updateData, {
    operator: req.user?.name || 'system',
    ip: req.ip
  });

  logger.api(req, `Order updated: ${id}`);
  res.json(responseHelper.success(order, '订单更新成功'));
}));

/**
 * 更新订单状态
 * PATCH /orders/:id/status
 */
router.patch('/:id/status', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const order = await Order.findByPk(id);
  if (!order) {
    return res.status(404).json(responseHelper.notFound('订单不存在'));
  }

  const oldStatus = order.status;
  await order.update({ status }, {
    operator: req.user?.name || 'system',
    ip: req.ip
  });

  logger.api(req, `Order status updated: ${id} from ${oldStatus} to ${status}`);
  res.json(responseHelper.success(order, '订单状态更新成功'));
}));

/**
 * 批量创建订单
 * POST /orders/batch
 */
router.post('/batch', asyncHandler(async (req, res) => {
  const { orders } = req.body;

  if (!Array.isArray(orders) || orders.length === 0) {
    return res.status(400).json(responseHelper.error('订单数组不能为空'));
  }

  if (orders.length > 50) {
    return res.status(400).json(responseHelper.error('批量创建订单数量不能超过50个'));
  }

  const results = {
    success: [],
    errors: []
  };

  // 使用事务确保数据一致性
  const transaction = await Order.sequelize.transaction();

  try {
    for (let i = 0; i < orders.length; i++) {
      const orderData = orders[i];
      try {
        const order = await Order.create(orderData, {
          transaction,
          ip: req.ip
        });
        results.success.push({
          index: i,
          order: order,
          original: orderData
        });
      } catch (error) {
        results.errors.push({
          index: i,
          error: error.message,
          original: orderData
        });
      }
    }

    // 如果有错误，回滚事务
    if (results.errors.length > 0) {
      await transaction.rollback();
      return res.status(400).json(responseHelper.error('批量创建部分失败', {
        successCount: 0,
        errorCount: results.errors.length,
        errors: results.errors
      }));
    }

    // 提交事务
    await transaction.commit();

    logger.api(req, `Batch created ${results.success.length} orders`);
    res.status(201).json(responseHelper.created({
      successCount: results.success.length,
      errorCount: results.errors.length,
      orders: results.success.map(item => item.order)
    }, `成功创建${results.success.length}个订单`));

  } catch (error) {
    await transaction.rollback();
    logger.error('Batch order creation failed:', error);
    res.status(500).json(responseHelper.error('批量创建订单失败', error.message));
  }
}));

/**
 * 删除订单
 * DELETE /orders/:id
 */
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await Order.findByPk(id);
  if (!order) {
    return res.status(404).json(responseHelper.notFound('订单不存在'));
  }

  if (!order.canBeDeleted()) {
    return res.status(400).json(responseHelper.error('订单当前状态不允许删除'));
  }

  await order.destroy();

  logger.api(req, `Order deleted: ${id}`);
  res.json(responseHelper.success(null, '订单删除成功'));
}));

module.exports = router;