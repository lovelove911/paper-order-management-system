/**
 * 统计分析路由
 * @description: 数据统计和分析相关的API路由定义
 */

const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const responseHelper = require('../utils/response-helper');
const { asyncHandler } = require('../middleware/error-middleware');
const { Order, Expense, sequelize } = require('../models');

/**
 * 获取概览统计
 * GET /statistics/overview
 */
router.get('/overview', asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const where = {};

  if (startDate && endDate) {
    where.created_at = {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    };
  }

  const [orderStats, revenueStats, expenseStats] = await Promise.all([
    Order.findAll({
      where,
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('final_price')), 'total_amount']
      ],
      group: ['status']
    }),
    Order.findAll({
      where: {
        status: { [Op.notIn]: ['cancelled'] },
        ...(startDate && endDate ? {
          created_at: {
            [Op.between]: [new Date(startDate), new Date(endDate)]
          }
        } : {})
      },
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('final_price')), 'total_amount']
      ]
    }),
    Expense.findAll({
      where: {
        status: 'approved',
        ...(startDate && endDate ? {
          expense_date: {
            [Op.between]: [startDate, endDate]
          }
        } : {})
      },
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'total_amount']
      ]
    })
  ]);

  const overview = {
    orders: {
      byStatus: orderStats.map(stat => ({
        status: stat.status,
        count: parseInt(stat.dataValues.count),
        amount: parseFloat(stat.dataValues.total_amount) || 0
      }))
    },
    revenue: {
      count: parseInt(revenueStats[0]?.dataValues.count) || 0,
      amount: parseFloat(revenueStats[0]?.dataValues.total_amount) || 0
    },
    expenses: {
      count: parseInt(expenseStats[0]?.dataValues.count) || 0,
      amount: parseFloat(expenseStats[0]?.dataValues.total_amount) || 0
    }
  };

  // 如果revenue为0，使用所有有效订单的总额作为预期收入
  if (overview.revenue.amount === 0 && overview.orders.byStatus.length > 0) {
    overview.revenue.count = overview.orders.byStatus.reduce((sum, stat) => sum + stat.count, 0);
    overview.revenue.amount = overview.orders.byStatus.reduce((sum, stat) => sum + stat.amount, 0);
  }

  // 计算利润
  overview.profit = {
    amount: overview.revenue.amount - overview.expenses.amount,
    rate: overview.revenue.amount > 0 ? 
      ((overview.revenue.amount - overview.expenses.amount) / overview.revenue.amount * 100).toFixed(2) : 0
  };

  res.json(responseHelper.success(overview, '概览统计获取成功'));
}));

/**
 * 获取财务统计
 * GET /statistics/finance
 */
router.get('/finance', asyncHandler(async (req, res) => {
  const { startDate, endDate, type = 'monthly' } = req.query;

  // 根据数据库方言选择不同的日期格式化函数
  const dialect = sequelize.getDialect();
  let dateFormatFn;

  switch (type) {
    case 'daily':
      if (dialect === 'sqlite') {
        dateFormatFn = (col) => sequelize.fn('strftime', '%Y-%m-%d', sequelize.col(col));
      } else {
        dateFormatFn = (col) => sequelize.fn('DATE_FORMAT', sequelize.col(col), '%Y-%m-%d');
      }
      break;
    case 'monthly':
      if (dialect === 'sqlite') {
        dateFormatFn = (col) => sequelize.fn('strftime', '%Y-%m', sequelize.col(col));
      } else {
        dateFormatFn = (col) => sequelize.fn('DATE_FORMAT', sequelize.col(col), '%Y-%m');
      }
      break;
    case 'yearly':
      if (dialect === 'sqlite') {
        dateFormatFn = (col) => sequelize.fn('strftime', '%Y', sequelize.col(col));
      } else {
        dateFormatFn = (col) => sequelize.fn('DATE_FORMAT', sequelize.col(col), '%Y');
      }
      break;
    default:
      if (dialect === 'sqlite') {
        dateFormatFn = (col) => sequelize.fn('strftime', '%Y-%m', sequelize.col(col));
      } else {
        dateFormatFn = (col) => sequelize.fn('DATE_FORMAT', sequelize.col(col), '%Y-%m');
      }
  }

  const where = {};
  if (startDate && endDate) {
    where.created_at = {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    };
  }

  const [revenueTrends, expenseTrends, ordersByStatus] = await Promise.all([
    Order.findAll({
      where: {
        status: { [Op.notIn]: ['cancelled'] },
        ...(startDate && endDate ? {
          created_at: {
            [Op.between]: [new Date(startDate), new Date(endDate)]
          }
        } : {})
      },
      attributes: [
        [dateFormatFn('created_at'), 'period'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('final_price')), 'total']
      ],
      group: [dateFormatFn('created_at')],
      order: [[dateFormatFn('created_at'), 'ASC']]
    }),
    Expense.findAll({
      where: {
        status: 'approved',
        ...(startDate && endDate ? {
          expense_date: {
            [Op.between]: [startDate, endDate]
          }
        } : {})
      },
      attributes: [
        [dateFormatFn('expense_date'), 'period'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      group: [dateFormatFn('expense_date')],
      order: [[dateFormatFn('expense_date'), 'ASC']]
    }),
    Order.findAll({
      where: {
        status: { [Op.notIn]: ['cancelled'] },
        ...(startDate && endDate ? {
          created_at: {
            [Op.between]: [new Date(startDate), new Date(endDate)]
          }
        } : {})
      },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('final_price')), 'total']
      ],
      group: ['status']
    })
  ]);

  const financeStats = {
    trends: {
      revenue: revenueTrends.map(trend => ({
        period: trend.dataValues.period,
        count: parseInt(trend.dataValues.count),
        amount: parseFloat(trend.dataValues.total)
      })),
      expenses: expenseTrends.map(trend => ({
        period: trend.dataValues.period,
        count: parseInt(trend.dataValues.count),
        amount: parseFloat(trend.dataValues.total)
      }))
    },
    ordersByStatus: ordersByStatus.map(order => ({
      status: order.status,
      count: parseInt(order.dataValues.count),
      amount: parseFloat(order.dataValues.total)
    }))
  };

  res.json(responseHelper.success(financeStats, '财务统计获取成功'));
}));


module.exports = router;