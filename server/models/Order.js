/**
 * 订单数据模型
 * @description: 订单信息数据模型定义
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Order = sequelize.define('Order', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      comment: '订单ID'
    },
    order_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: '订单编号'
    },
    customer_wechat: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '客户微信号',
      validate: {
        notEmpty: {
          msg: '客户微信号不能为空'
        },
        len: {
          args: [1, 50],
          msg: '客户微信号长度必须在1-50字符之间'
        }
      }
    },

    // 订单基本信息
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      comment: '论文标题',
      validate: {
        notEmpty: {
          msg: '论文标题不能为空'
        },
        len: {
          args: [1, 200],
          msg: '论文标题长度必须在1-200字符之间'
        }
      }
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '论文类型',
      validate: {
        notEmpty: {
          msg: '论文类型不能为空'
        }
      }
    },
    subject: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '专业学科'
    },
    word_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: '字数要求',
      validate: {
        min: 0
      }
    },
    page_count: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '页数要求'
    },

    // 价格信息
    quoted_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
      comment: '报价',
      validate: {
        min: 0
      }
    },
    final_price: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: '最终价格'
    },
    discount_amount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: '折扣金额'
    },

    // 状态和优先级
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'in_progress', 'review', 'revision', 'completed', 'delivered', 'cancelled'),
      defaultValue: 'pending',
      comment: '订单状态'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      defaultValue: 'medium',
      comment: '优先级'
    },

    // 时间信息
    deadline: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: '截止时间'
    },
    started_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '开始时间'
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '完成时间'
    },
    delivered_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '交付时间'
    },

    // 分配信息
    assignee: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '负责人'
    },
    assistant: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '助理'
    },
    reviewer: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '审核人'
    },

    // 内容要求
    requirements: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '详细要求'
    },
    reference_materials: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '参考资料'
    },
    special_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '特殊备注'
    },

    // 进度信息
    progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '完成进度(0-100)',
      validate: {
        min: 0,
        max: 100
      }
    },
    quality_score: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '质量评分(1-5)',
      validate: {
        min: 1,
        max: 5
      }
    },

    // 财务汇总
    total_paid: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: '已收金额'
    },
    total_cost: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: '总成本'
    },
    profit: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
      comment: '利润'
    },
    profit_rate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.00,
      comment: '利润率'
    },

    // 审计字段
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '更新时间'
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '删除时间（软删除）'
    }
  }, {
    tableName: 'orders',
    timestamps: true,
    paranoid: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    indexes: [
      {
        name: 'idx_orders_customer_wechat',
        fields: ['customer_wechat']
      },
      {
        name: 'idx_orders_status',
        fields: ['status']
      },
      {
        name: 'idx_orders_priority',
        fields: ['priority']
      },
      {
        name: 'idx_orders_assignee',
        fields: ['assignee']
      },
      {
        name: 'idx_orders_deadline',
        fields: ['deadline']
      },
      {
        name: 'idx_orders_created_at',
        fields: ['created_at']
      },
      {
        name: 'idx_orders_customer_status',
        fields: ['customer_wechat', 'status']
      },
      {
        name: 'idx_orders_status_deadline',
        fields: ['status', 'deadline']
      },
      {
        name: 'uk_orders_number',
        unique: true,
        fields: ['order_number']
      }
    ],
    comment: '订单信息表'
  });

  // 定义关联关系
  Order.associate = (models) => {
    // 一个订单有多个支出记录
    Order.hasMany(models.Expense, {
      foreignKey: 'order_id',
      as: 'expenses'
    });

    // 一个订单有多个操作日志
    Order.hasMany(models.OrderLog, {
      foreignKey: 'order_id',
      as: 'logs'
    });

    // 一个订单有多个文件
    Order.hasMany(models.File, {
      foreignKey: 'entity_id',
      constraints: false,
      scope: {
        entity_type: 'order'
      },
      as: 'files'
    });
  };

  // 钩子函数
  Order.beforeValidate(async (order, options) => {
    // 生成订单编号（在验证之前）
    if (!order.order_number) {
      const date = new Date();
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
      const randomStr = Math.random().toString(36).substr(2, 6).toUpperCase();
      order.order_number = `ORD${dateStr}${randomStr}`;
    }

    // 设置最终价格
    if (!order.final_price) {
      order.final_price = order.quoted_price - (order.discount_amount || 0);
    }
  });

  Order.afterCreate(async (order, options) => {
    // 记录操作日志
    await sequelize.models.OrderLog.create({
      order_id: order.id,
      action: 'create',
      operator: 'system',
      description: '订单创建',
      ip_address: options.ip || '127.0.0.1'
    });

  });

  Order.afterUpdate(async (order, options) => {
    // 记录状态变更日志
    if (order.changed('status')) {
      const previousStatus = order._previousDataValues.status;
      await sequelize.models.OrderLog.create({
        order_id: order.id,
        action: 'status_change',
        operator: options.operator || 'system',
        description: `状态从 ${previousStatus} 变更为 ${order.status}`,
        field_name: 'status',
        old_value: previousStatus,
        new_value: order.status,
        ip_address: options.ip || '127.0.0.1'
      });
    }

    // 自动设置时间戳
    const updateFields = {};
    if (order.status === 'in_progress' && !order.started_at) {
      updateFields.started_at = new Date();
    }
    if (order.status === 'completed' && !order.completed_at) {
      updateFields.completed_at = new Date();
    }
    if (order.status === 'delivered' && !order.delivered_at) {
      updateFields.delivered_at = new Date();
    }

    // 如果有时间戳需要更新，先更新时间戳
    if (Object.keys(updateFields).length > 0) {
      await order.update(updateFields, { hooks: false });
    }

    // 重新计算财务数据（使用直接更新避免递归）
    await order.updateFinancialSummary({ skipHook: true });
  });

  // 实例方法
  Order.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());

    // 格式化金额
    ['quoted_price', 'final_price', 'discount_amount', 'total_paid', 'total_cost', 'profit', 'profit_rate'].forEach(field => {
      if (values[field] !== null) {
        values[field] = parseFloat(values[field]);
      }
    });

    // 格式化时间
    ['deadline', 'started_at', 'completed_at', 'delivered_at', 'created_at', 'updated_at'].forEach(field => {
      if (values[field]) {
        values[field] = new Date(values[field]).getTime();
      }
    });

    return values;
  };

  Order.prototype.updateFinancialSummary = async function(options = {}) {
    // 计算总成本（仅基于支出记录）
    const expenses = await this.getExpenses({
      where: { status: 'approved' }
    });
    const totalCost = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

    // 使用订单的最终价格作为已收款金额
    const totalPaid = parseFloat(this.final_price) || 0;

    // 计算利润和利润率
    const profit = totalPaid - totalCost;
    const profitRate = totalPaid > 0 ? (profit / totalPaid) * 100 : 0;

    // 更新订单财务汇总（避免再次触发钩子）
    if (options.skipHook) {
      await this.update({
        total_paid: totalPaid,
        total_cost: totalCost,
        profit: profit,
        profit_rate: profitRate
      }, { hooks: false });
    } else {
      await this.update({
        total_paid: totalPaid,
        total_cost: totalCost,
        profit: profit,
        profit_rate: profitRate
      });
    }
  };

  Order.prototype.canBeDeleted = function() {
    // 只有已交付的订单不能删除，其他状态都允许删除
    return this.status !== 'delivered';
  };

  Order.prototype.canBeModified = function() {
    return !['completed', 'delivered', 'cancelled'].includes(this.status);
  };

  // 类方法
  Order.findByStatus = function(status, options = {}) {
    return this.findAll({
      where: { status },
      ...options
    });
  };

  Order.findByCustomerWechat = function(customerWechat, options = {}) {
    return this.findAll({
      where: { customer_wechat: customerWechat },
      ...options
    });
  };

  Order.findUrgentOrders = function(options = {}) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.findAll({
      where: {
        deadline: {
          [sequelize.Sequelize.Op.lt]: tomorrow
        },
        status: {
          [sequelize.Sequelize.Op.in]: ['pending', 'confirmed', 'in_progress', 'review', 'revision']
        }
      },
      ...options
    });
  };

  Order.getStatistics = async function(startDate, endDate) {
    const where = {};
    if (startDate && endDate) {
      where.created_at = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    const stats = await this.findAll({
      where,
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('final_price')), 'total_amount'],
        [sequelize.fn('AVG', sequelize.col('final_price')), 'avg_amount']
      ],
      group: ['status']
    });

    return stats;
  };

  return Order;
};