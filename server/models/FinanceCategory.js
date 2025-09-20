/**
 * 财务分类数据模型
 * @description: 收支分类管理数据模型定义
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const FinanceCategory = sequelize.define('FinanceCategory', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      comment: '分类ID'
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '分类名称',
      validate: {
        notEmpty: {
          msg: '分类名称不能为空'
        },
        len: {
          args: [1, 100],
          msg: '分类名称长度必须在1-100字符之间'
        }
      }
    },
    type: {
      type: DataTypes.ENUM('income', 'expense'),
      allowNull: false,
      comment: '分类类型'
    },
    parent_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      comment: '父级分类ID',
      references: {
        model: 'finance_categories',
        key: 'id'
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '分类描述'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序号'
    },

    // 状态信息
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: '是否启用'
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
    }
  }, {
    tableName: 'finance_categories',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        name: 'idx_categories_type',
        fields: ['type']
      },
      {
        name: 'idx_categories_parent_id',
        fields: ['parent_id']
      },
      {
        name: 'idx_categories_active',
        fields: ['is_active']
      },
      {
        name: 'idx_categories_sort',
        fields: ['sort_order']
      }
    ],
    comment: '财务分类表'
  });

  // 定义关联关系
  FinanceCategory.associate = (models) => {
    // 自关联 - 父子分类关系
    FinanceCategory.hasMany(FinanceCategory, {
      foreignKey: 'parent_id',
      as: 'children'
    });

    FinanceCategory.belongsTo(FinanceCategory, {
      foreignKey: 'parent_id',
      as: 'parent'
    });

    // 一个分类有多个支出记录
    FinanceCategory.hasMany(models.Expense, {
      foreignKey: 'category_id',
      as: 'expenses'
    });
  };

  // 钩子函数
  FinanceCategory.beforeDestroy(async (category, options) => {
    // 检查是否有子分类
    const children = await FinanceCategory.findAll({
      where: { parent_id: category.id }
    });

    if (children.length > 0) {
      throw new Error('请先删除子分类');
    }

    // 检查是否有关联的支出记录
    const expenses = await sequelize.models.Expense.findAll({
      where: { category_id: category.id }
    });

    if (expenses.length > 0) {
      throw new Error('该分类下存在支出记录，无法删除');
    }
  });

  // 实例方法
  FinanceCategory.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());

    // 格式化时间
    ['created_at', 'updated_at'].forEach(field => {
      if (values[field]) {
        values[field] = new Date(values[field]).getTime();
      }
    });

    return values;
  };

  FinanceCategory.prototype.getFullName = function() {
    if (this.parent && this.parent.name) {
      return `${this.parent.name} > ${this.name}`;
    }
    return this.name;
  };

  FinanceCategory.prototype.hasChildren = async function() {
    const count = await FinanceCategory.count({
      where: { parent_id: this.id }
    });
    return count > 0;
  };

  FinanceCategory.prototype.canBeDeleted = async function() {
    // 检查是否有子分类
    const hasChildren = await this.hasChildren();
    if (hasChildren) {
      return false;
    }

    // 检查是否有关联的支出记录
    const expenseCount = await sequelize.models.Expense.count({
      where: { category_id: this.id }
    });

    return expenseCount === 0;
  };

  // 类方法
  FinanceCategory.findByType = function(type, options = {}) {
    return this.findAll({
      where: { type },
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
      ...options
    });
  };

  FinanceCategory.findActive = function(options = {}) {
    return this.findAll({
      where: { is_active: true },
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
      ...options
    });
  };

  FinanceCategory.findRootCategories = function(type = null, options = {}) {
    const where = { parent_id: null };
    if (type) {
      where.type = type;
    }

    return this.findAll({
      where,
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
      ...options
    });
  };

  FinanceCategory.findWithChildren = function(type = null, options = {}) {
    const where = { parent_id: null };
    if (type) {
      where.type = type;
    }

    return this.findAll({
      where,
      include: [{
        model: FinanceCategory,
        as: 'children',
        where: { is_active: true },
        required: false,
        order: [['sort_order', 'ASC'], ['name', 'ASC']]
      }],
      order: [
        ['sort_order', 'ASC'],
        ['name', 'ASC'],
        [{ model: FinanceCategory, as: 'children' }, 'sort_order', 'ASC'],
        [{ model: FinanceCategory, as: 'children' }, 'name', 'ASC']
      ],
      ...options
    });
  };

  FinanceCategory.buildTree = async function(type = null) {
    const categories = await this.findWithChildren(type, {
      where: { is_active: true }
    });

    return categories.map(category => ({
      ...category.toJSON(),
      children: category.children || []
    }));
  };

  FinanceCategory.getStatistics = async function(startDate, endDate) {
    const where = {};
    if (startDate && endDate) {
      where.expense_date = {
        [sequelize.Sequelize.Op.between]: [startDate, endDate]
      };
    }

    const stats = await this.findAll({
      where: { type: 'expense', is_active: true },
      include: [{
        model: sequelize.models.Expense,
        as: 'expenses',
        where: {
          ...where,
          status: 'approved'
        },
        required: false,
        attributes: []
      }],
      attributes: [
        'id',
        'name',
        [sequelize.fn('COUNT', sequelize.col('expenses.id')), 'expense_count'],
        [sequelize.fn('SUM', sequelize.col('expenses.amount')), 'total_amount']
      ],
      group: ['FinanceCategory.id'],
      order: [['sort_order', 'ASC'], ['name', 'ASC']]
    });

    return stats;
  };

  FinanceCategory.initializeDefaults = async function() {
    const defaultCategories = [
      // 支出分类
      { name: '人工成本', type: 'expense', sort_order: 1, description: '写作、编辑、校对等人工费用' },
      { name: '运营成本', type: 'expense', sort_order: 2, description: '办公、设备、网络等运营费用' },
      { name: '营销成本', type: 'expense', sort_order: 3, description: '广告、推广等营销费用' },
      { name: '其他支出', type: 'expense', sort_order: 4, description: '其他杂项支出' },

      // 收入分类
      { name: '订单收入', type: 'income', sort_order: 1, description: '订单业务收入' },
      { name: '其他收入', type: 'income', sort_order: 2, description: '其他收入来源' }
    ];

    for (const categoryData of defaultCategories) {
      const [category, created] = await this.findOrCreate({
        where: { name: categoryData.name, type: categoryData.type },
        defaults: categoryData
      });

      if (created) {
        console.log(`Created default category: ${category.name}`);
      }
    }
  };

  return FinanceCategory;
};