/**
 * 支出记录数据模型
 * @description: 订单支出成本记录数据模型定义
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Expense = sequelize.define('Expense', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      comment: '支出记录ID'
    },
    order_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      comment: '关联订单ID（可选）',
      references: {
        model: 'orders',
        key: 'id'
      }
    },

    // 支出信息
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '支出金额',
      validate: {
        min: {
          args: 0.01,
          msg: '支出金额必须大于0'
        }
      }
    },
    expense_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '支出类型',
      validate: {
        notEmpty: {
          msg: '支出类型不能为空'
        }
      }
    },
    category_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      comment: '支出分类ID',
      references: {
        model: 'finance_categories',
        key: 'id'
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: '支出说明',
      validate: {
        notEmpty: {
          msg: '支出说明不能为空'
        }
      }
    },

    // 凭证信息
    receipt_number: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '凭证编号'
    },
    receipt_image: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: '凭证图片'
    },
    invoice_number: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '发票号码'
    },

    // 时间信息
    expense_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: '支出日期'
    },

    // 审批信息
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
      comment: '审批状态'
    },
    approved_by: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '审批人'
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '审批时间'
    },

    // 操作信息
    created_by: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '创建人'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '备注信息'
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
    tableName: 'expenses',
    timestamps: true,
    paranoid: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    indexes: [
      {
        name: 'idx_expenses_order_id',
        fields: ['order_id']
      },
      {
        name: 'idx_expenses_type',
        fields: ['expense_type']
      },
      {
        name: 'idx_expenses_category_id',
        fields: ['category_id']
      },
      {
        name: 'idx_expenses_date',
        fields: ['expense_date']
      },
      {
        name: 'idx_expenses_status',
        fields: ['status']
      },
      {
        name: 'idx_expenses_created_by',
        fields: ['created_by']
      }
    ],
    comment: '支出记录表'
  });

  // 定义关联关系
  Expense.associate = (models) => {
    // 支出记录可以属于一个订单
    Expense.belongsTo(models.Order, {
      foreignKey: 'order_id',
      as: 'order'
    });

    // 支出记录属于一个分类
    Expense.belongsTo(models.FinanceCategory, {
      foreignKey: 'category_id',
      as: 'category'
    });

    // 支出记录可以有多个文件附件
    Expense.hasMany(models.File, {
      foreignKey: 'entity_id',
      constraints: false,
      scope: {
        entity_type: 'expense'
      },
      as: 'files'
    });
  };

  // 钩子函数
  Expense.afterCreate(async (expense, options) => {
    // 如果关联了订单，记录操作日志
    if (expense.order_id) {
      await sequelize.models.OrderLog.create({
        order_id: expense.order_id,
        action: 'expense_add',
        operator: expense.created_by || 'system',
        description: `添加支出记录: ${expense.amount}元 - ${expense.description}`,
        ip_address: options.ip || '127.0.0.1'
      });
    }

    // 如果支出状态为已审批，更新订单财务汇总
    if (expense.status === 'approved' && expense.order_id) {
      const order = await sequelize.models.Order.findByPk(expense.order_id);
      if (order) {
        await order.updateFinancialSummary();
      }
    }
  });

  Expense.afterUpdate(async (expense, options) => {
    // 如果状态变更为审批通过，记录日志并更新订单财务
    if (expense.changed('status') && expense.status === 'approved') {
      if (expense.order_id) {
        await sequelize.models.OrderLog.create({
          order_id: expense.order_id,
          action: 'expense_approve',
          operator: expense.approved_by || 'system',
          description: `支出审批通过: ${expense.amount}元 - ${expense.description}`,
          ip_address: options.ip || '127.0.0.1'
        });

        // 更新订单财务汇总
        const order = await sequelize.models.Order.findByPk(expense.order_id);
        if (order) {
          await order.updateFinancialSummary();
        }
      }

      // 更新审批时间
      expense.approved_at = new Date();
      await expense.save({ hooks: false });
    }
  });

  // 实例方法
  Expense.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());

    // 格式化金额
    if (values.amount !== null) {
      values.amount = parseFloat(values.amount);
    }

    // 格式化时间
    ['approved_at', 'created_at', 'updated_at'].forEach(field => {
      if (values[field]) {
        values[field] = new Date(values[field]).getTime();
      }
    });

    // 格式化日期
    if (values.expense_date) {
      values.expense_date = values.expense_date.toString();
    }

    return values;
  };

  Expense.prototype.canBeModified = function() {
    return this.status === 'pending';
  };

  Expense.prototype.canBeDeleted = function() {
    return this.status === 'pending';
  };

  Expense.prototype.approve = async function(approvedBy) {
    this.status = 'approved';
    this.approved_by = approvedBy;
    this.approved_at = new Date();
    return await this.save();
  };

  Expense.prototype.reject = async function(approvedBy) {
    this.status = 'rejected';
    this.approved_by = approvedBy;
    this.approved_at = new Date();
    return await this.save();
  };

  // 类方法
  Expense.findByOrder = function(orderId, options = {}) {
    return this.findAll({
      where: { order_id: orderId },
      order: [['expense_date', 'DESC']],
      ...options
    });
  };

  Expense.findByType = function(type, options = {}) {
    return this.findAll({
      where: { expense_type: type },
      ...options
    });
  };

  Expense.findByCategory = function(categoryId, options = {}) {
    return this.findAll({
      where: { category_id: categoryId },
      ...options
    });
  };

  Expense.findByDateRange = function(startDate, endDate, options = {}) {
    return this.findAll({
      where: {
        expense_date: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        }
      },
      ...options
    });
  };

  Expense.findPendingApproval = function(options = {}) {
    return this.findAll({
      where: { status: 'pending' },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  Expense.getStatistics = async function(startDate, endDate) {
    const where = {
      status: 'approved'
    };

    if (startDate && endDate) {
      where.expense_date = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    const stats = await this.findAll({
      where,
      attributes: [
        'expense_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'total_amount'],
        [sequelize.fn('AVG', sequelize.col('amount')), 'avg_amount']
      ],
      group: ['expense_type']
    });

    return stats;
  };

  Expense.getTotalByOrder = async function(orderId) {
    const result = await this.findAll({
      where: {
        order_id: orderId,
        status: 'approved'
      },
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ]
    });

    return result[0] ? parseFloat(result[0].dataValues.total) || 0 : 0;
  };

  Expense.getTotalByCategory = async function(categoryId, startDate, endDate) {
    const where = {
      category_id: categoryId,
      status: 'approved'
    };

    if (startDate && endDate) {
      where.expense_date = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    const result = await this.findAll({
      where,
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ]
    });

    return result[0] ? parseFloat(result[0].dataValues.total) || 0 : 0;
  };

  return Expense;
};