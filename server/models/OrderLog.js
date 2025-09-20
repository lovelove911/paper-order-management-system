/**
 * 订单日志数据模型
 * @description: 订单操作日志记录数据模型定义
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const OrderLog = sequelize.define('OrderLog', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      comment: '日志ID'
    },
    order_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      comment: '订单ID',
      references: {
        model: 'orders',
        key: 'id'
      }
    },

    // 操作信息
    action: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '操作类型',
      validate: {
        notEmpty: {
          msg: '操作类型不能为空'
        }
      }
    },
    operator: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '操作人',
      validate: {
        notEmpty: {
          msg: '操作人不能为空'
        }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '操作描述'
    },

    // 变更信息
    field_name: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '变更字段'
    },
    old_value: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '原值'
    },
    new_value: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '新值'
    },

    // 额外信息
    ip_address: {
      type: DataTypes.STRING(45),
      allowNull: true,
      comment: 'IP地址'
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '用户代理'
    },
    extra_data: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '额外数据'
    },

    // 审计字段
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    }
  }, {
    tableName: 'order_logs',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        name: 'idx_logs_order_id',
        fields: ['order_id']
      },
      {
        name: 'idx_logs_action',
        fields: ['action']
      },
      {
        name: 'idx_logs_operator',
        fields: ['operator']
      },
      {
        name: 'idx_logs_created_at',
        fields: ['created_at']
      },
      {
        name: 'idx_logs_order_action',
        fields: ['order_id', 'action']
      }
    ],
    comment: '订单操作日志表'
  });

  // 定义关联关系
  OrderLog.associate = (models) => {
    // 日志属于一个订单
    OrderLog.belongsTo(models.Order, {
      foreignKey: 'order_id',
      as: 'order'
    });
  };

  // 实例方法
  OrderLog.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());

    // 格式化时间
    if (values.created_at) {
      values.created_at = new Date(values.created_at).getTime();
    }

    return values;
  };

  OrderLog.prototype.getFormattedAction = function() {
    const actionMap = {
      'create': '创建订单',
      'update': '更新订单',
      'status_change': '状态变更',
      'assign': '分配任务',
      'payment_add': '添加收款',
      'payment_confirm': '确认收款',
      'expense_add': '添加支出',
      'expense_approve': '审批支出',
      'file_upload': '上传文件',
      'file_delete': '删除文件',
      'comment_add': '添加备注',
      'delete': '删除订单'
    };

    return actionMap[this.action] || this.action;
  };

  // 类方法
  OrderLog.findByOrder = function(orderId, options = {}) {
    return this.findAll({
      where: { order_id: orderId },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  OrderLog.findByAction = function(action, options = {}) {
    return this.findAll({
      where: { action },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  OrderLog.findByOperator = function(operator, options = {}) {
    return this.findAll({
      where: { operator },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  OrderLog.findByDateRange = function(startDate, endDate, options = {}) {
    return this.findAll({
      where: {
        created_at: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        }
      },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  OrderLog.findRecentLogs = function(limit = 50, options = {}) {
    return this.findAll({
      limit,
      order: [['created_at', 'DESC']],
      include: [{
        model: sequelize.models.Order,
        as: 'order',
        attributes: ['id', 'order_number', 'title'],
      }],
      ...options
    });
  };

  OrderLog.getActivitySummary = async function(startDate, endDate) {
    const where = {};
    if (startDate && endDate) {
      where.created_at = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    const stats = await this.findAll({
      where,
      attributes: [
        'action',
        'operator',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('MAX', sequelize.col('created_at')), 'last_activity']
      ],
      group: ['action', 'operator'],
      order: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'DESC']
      ]
    });

    return stats;
  };

  OrderLog.getOperatorActivity = async function(operator, startDate, endDate) {
    const where = { operator };
    if (startDate && endDate) {
      where.created_at = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    const stats = await this.findAll({
      where,
      attributes: [
        'action',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('MAX', sequelize.col('created_at')), 'last_activity']
      ],
      group: ['action'],
      order: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'DESC']
      ]
    });

    return stats;
  };

  OrderLog.cleanup = async function(daysToKeep = 365) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const deletedCount = await this.destroy({
      where: {
        created_at: {
          [sequelize.Sequelize.Op.lt]: cutoffDate
        },
        action: {
          [sequelize.Sequelize.Op.notIn]: ['create', 'delete'] // 保留创建和删除日志
        }
      }
    });

    return deletedCount;
  };

  // 静态方法：记录日志
  OrderLog.log = async function(orderId, action, operator, description = null, options = {}) {
    const logData = {
      order_id: orderId,
      action,
      operator,
      description,
      ip_address: options.ip,
      user_agent: options.userAgent,
      field_name: options.fieldName,
      old_value: options.oldValue,
      new_value: options.newValue,
      extra_data: options.extraData
    };

    return await this.create(logData);
  };

  // 静态方法：记录字段变更
  OrderLog.logFieldChange = async function(orderId, operator, fieldName, oldValue, newValue, description = null, options = {}) {
    return await this.log(orderId, 'field_change', operator, description || `字段 ${fieldName} 变更`, {
      ...options,
      fieldName,
      oldValue: oldValue ? String(oldValue) : null,
      newValue: newValue ? String(newValue) : null
    });
  };

  // 静态方法：记录状态变更
  OrderLog.logStatusChange = async function(orderId, operator, oldStatus, newStatus, options = {}) {
    return await this.logFieldChange(
      orderId,
      operator,
      'status',
      oldStatus,
      newStatus,
      `状态从 ${oldStatus} 变更为 ${newStatus}`,
      options
    );
  };

  return OrderLog;
};