# 开发契约和规范

> 本文档定义了论文订单财务管理系统的开发规范、编码标准和团队协作规则，确保项目的代码质量和长期可维护性。

## 📋 目录

- [开发原则](#开发原则)
- [技术规范](#技术规范)
- [代码规范](#代码规范)
- [API设计规范](#api设计规范)
- [数据库规范](#数据库规范)
- [前端开发规范](#前端开发规范)
- [测试规范](#测试规范)
- [Git工作流](#git工作流)
- [安全规范](#安全规范)
- [错误处理](#错误处理)
- [性能要求](#性能要求)

## 🎯 开发原则

### 核心原则
1. **简洁性优先** - 代码简洁明了，避免过度设计
2. **可维护性** - 代码结构清晰，便于后续维护
3. **稳定性保证** - 确保系统稳定运行，数据安全
4. **用户体验** - 界面友好，操作简便
5. **性能优化** - 合理的性能优化，避免过早优化

### 设计模式
- **MVC模式** - 明确分离业务逻辑、数据和视图
- **RESTful API** - 统一的API设计风格
- **单一职责** - 每个模块职责明确
- **松耦合** - 模块间依赖最小化

## 🔧 技术规范

### Node.js 规范
```javascript
// 统一使用 ES6+ 语法
const express = require('express');
const { Order, Customer } = require('../models');

// 统一的异步处理
const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll();
    return res.json({
      code: 200,
      message: 'success',
      data: orders,
      timestamp: Date.now()
    });
  } catch (error) {
    return res.status(500).json({
      code: 500,
      message: error.message,
      data: null,
      timestamp: Date.now()
    });
  }
};
```

### 依赖管理
- **生产依赖** - 只包含运行时必需的包
- **开发依赖** - 开发工具和测试框架
- **版本锁定** - 使用 package-lock.json 锁定版本
- **安全审计** - 定期运行 `npm audit`

## 📝 代码规范

### 命名规范
```javascript
// 变量和函数：camelCase
const userName = 'john';
const getUserInfo = () => {};

// 常量：UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const API_BASE_URL = '/api/v1';

// 类名：PascalCase
class OrderService {
  constructor() {}
}

// 文件名：kebab-case
// order-service.js
// user-controller.js
```

### 文件结构规范
```javascript
// 文件头部注释
/**
 * 订单服务模块
 * @author: Developer Name
 * @date: 2024-12-XX
 * @description: 处理订单相关业务逻辑
 */

// 依赖导入
const express = require('express');
const { Order } = require('../models');

// 常量定义
const ORDER_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
};

// 主要功能实现
class OrderService {
  // 方法注释
  /**
   * 创建新订单
   * @param {Object} orderData - 订单数据
   * @returns {Promise<Object>} 创建的订单对象
   */
  async createOrder(orderData) {
    // 实现代码
  }
}

module.exports = OrderService;
```

### 注释规范
```javascript
// 单行注释：说明复杂逻辑
const profit = income - cost; // 计算订单利润

/**
 * 多行注释：函数和类的说明
 * @param {string} orderId - 订单ID
 * @param {string} status - 新状态
 * @returns {Promise<boolean>} 更新是否成功
 * @throws {Error} 订单不存在时抛出错误
 */
async function updateOrderStatus(orderId, status) {
  // 实现代码
}
```

## 🌐 API设计规范

### RESTful API 设计
```javascript
// 资源命名：复数形式
GET    /api/v1/orders          // 获取订单列表
GET    /api/v1/orders/:id      // 获取单个订单
POST   /api/v1/orders          // 创建订单
PUT    /api/v1/orders/:id      // 更新订单
DELETE /api/v1/orders/:id      // 删除订单

// 嵌套资源
GET    /api/v1/orders/:id/payments  // 获取订单的收款记录
POST   /api/v1/orders/:id/payments  // 为订单添加收款记录
```

### 统一响应格式
```javascript
// 成功响应
{
  "code": 200,
  "message": "success",
  "data": {
    // 响应数据
  },
  "timestamp": 1703123456789
}

// 分页响应
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  },
  "timestamp": 1703123456789
}

// 错误响应
{
  "code": 400,
  "message": "参数验证失败",
  "data": {
    "errors": [
      {
        "field": "email",
        "message": "邮箱格式不正确"
      }
    ]
  },
  "timestamp": 1703123456789
}
```

### 状态码使用
- **200** - 请求成功
- **201** - 创建成功
- **400** - 请求参数错误
- **401** - 未授权
- **403** - 禁止访问
- **404** - 资源不存在
- **500** - 服务器内部错误

## 🗄️ 数据库规范

### 表设计规范
```sql
-- 表名：复数形式，下划线分隔
CREATE TABLE customers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '客户姓名',
  phone VARCHAR(20) COMMENT '联系电话',
  email VARCHAR(100) COMMENT '邮箱地址',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）'
);

-- 字段规范
-- id: 主键，BIGINT AUTO_INCREMENT
-- 时间字段：created_at, updated_at, deleted_at
-- 外键：表名_id，如 customer_id
-- 布尔字段：is_开头，如 is_active
```

### 索引策略
```sql
-- 主键索引（自动创建）
PRIMARY KEY (id)

-- 唯一索引
UNIQUE KEY uk_customers_email (email)

-- 普通索引
KEY idx_orders_status (status)
KEY idx_orders_customer_id (customer_id)
KEY idx_orders_created_at (created_at)

-- 复合索引
KEY idx_orders_customer_status (customer_id, status)
```

### 数据迁移规范
```javascript
// migration 文件命名：YYYYMMDDHHMMSS-description.js
// 20241201120000-create-orders-table.js

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('orders', {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true
      },
      // 其他字段定义
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('orders');
  }
};
```

## 🎨 前端开发规范

### HTML 规范
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>论文订单管理系统</title>
</head>
<body>
  <!-- 语义化标签 -->
  <header class="header">
    <nav class="navbar">
      <!-- 导航内容 -->
    </nav>
  </header>

  <main class="main-content">
    <section class="order-section">
      <!-- 订单内容 -->
    </section>
  </main>

  <footer class="footer">
    <!-- 页脚内容 -->
  </footer>
</body>
</html>
```

### CSS 规范
```css
/* BEM 命名规范 */
.order-list {}                    /* Block */
.order-list__item {}              /* Element */
.order-list__item--urgent {}      /* Modifier */

/* 响应式设计 */
@media (max-width: 768px) {
  .order-list {
    display: block;
  }
}

/* CSS变量使用 */
:root {
  --primary-color: #007bff;
  --success-color: #28a745;
  --danger-color: #dc3545;
}
```

### JavaScript 规范
```javascript
// 模块化开发
const OrderManager = {
  // 数据
  orders: [],

  // 初始化
  init() {
    this.bindEvents();
    this.loadOrders();
  },

  // 事件绑定
  bindEvents() {
    document.getElementById('add-order-btn')
      .addEventListener('click', this.showAddOrderModal.bind(this));
  },

  // 异步请求
  async loadOrders() {
    try {
      const response = await fetch('/api/v1/orders');
      const result = await response.json();

      if (result.code === 200) {
        this.orders = result.data;
        this.renderOrders();
      }
    } catch (error) {
      console.error('加载订单失败:', error);
      this.showError('加载订单失败，请重试');
    }
  }
};

// 页面加载后初始化
document.addEventListener('DOMContentLoaded', () => {
  OrderManager.init();
});
```

## 🧪 测试规范

### 单元测试
```javascript
// 使用 Jest 框架
const OrderService = require('../services/order-service');

describe('OrderService', () => {
  let orderService;

  beforeEach(() => {
    orderService = new OrderService();
  });

  describe('createOrder', () => {
    it('应该成功创建订单', async () => {
      const orderData = {
        customerId: 1,
        title: '测试论文',
        wordCount: 5000,
        price: 500
      };

      const result = await orderService.createOrder(orderData);

      expect(result).toBeDefined();
      expect(result.id).toBeGreaterThan(0);
      expect(result.title).toBe(orderData.title);
    });

    it('缺少必要参数时应该抛出错误', async () => {
      const orderData = {};

      await expect(orderService.createOrder(orderData))
        .rejects.toThrow('缺少必要参数');
    });
  });
});
```

### 测试覆盖率要求
- **核心业务逻辑** - 90%+ 覆盖率
- **API接口** - 80%+ 覆盖率
- **工具函数** - 95%+ 覆盖率

## 📦 Git工作流

### 分支规范
```bash
# 主分支
main          # 生产环境代码
develop       # 开发环境代码

# 功能分支
feature/order-management    # 订单管理功能
feature/financial-module    # 财务模块

# 修复分支
hotfix/payment-bug         # 支付bug修复
bugfix/ui-layout-issue     # UI布局问题
```

### 提交规范
```bash
# 提交格式：<类型>(<范围>): <描述>
feat(order): 添加订单状态更新功能
fix(payment): 修复收款金额计算错误
docs(api): 更新API文档
style(css): 调整订单列表样式
refactor(service): 重构订单服务代码
test(order): 添加订单创建测试用例
chore(deps): 更新依赖包版本
```

### 代码提交前检查
```bash
# 运行检查脚本
npm run lint        # 代码规范检查
npm run test        # 运行测试用例
npm run build       # 构建检查
```

## 🔒 安全规范

### 数据验证
```javascript
// 输入验证
const validateOrderData = (data) => {
  const schema = Joi.object({
    customerId: Joi.number().integer().positive().required(),
    title: Joi.string().min(1).max(200).required(),
    wordCount: Joi.number().integer().min(0).required(),
    price: Joi.number().min(0).required()
  });

  return schema.validate(data);
};

// 参数清理
const sanitizeInput = (input) => {
  return input.toString()
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[\/\!]*?[^<>]*?>/gi, '')
    .replace(/<style[^>]*>.*?<\/style>/gi, '');
};
```

### 文件上传安全
```javascript
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    // 文件名重命名，避免冲突
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB限制
  },
  fileFilter: (req, file, cb) => {
    // 文件类型验证
    const allowedTypes = ['.xlsx', '.docx', '.pdf', '.txt'];
    const fileExt = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'));
    }
  }
});
```

## ⚠️ 错误处理

### 统一错误处理中间件
```javascript
const errorHandler = (err, req, res, next) => {
  console.error('错误详情:', err);

  // 数据库错误
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      code: 400,
      message: '数据验证失败',
      data: {
        errors: err.errors.map(e => ({
          field: e.path,
          message: e.message
        }))
      },
      timestamp: Date.now()
    });
  }

  // 文件上传错误
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      code: 400,
      message: '文件大小超出限制',
      data: null,
      timestamp: Date.now()
    });
  }

  // 默认错误
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null,
    timestamp: Date.now()
  });
};
```

### 业务异常定义
```javascript
class BusinessError extends Error {
  constructor(message, code = 400) {
    super(message);
    this.name = 'BusinessError';
    this.code = code;
  }
}

// 使用示例
const createOrder = async (orderData) => {
  const customer = await Customer.findByPk(orderData.customerId);
  if (!customer) {
    throw new BusinessError('客户不存在', 404);
  }

  // 创建订单逻辑
};
```

## 🚀 性能要求

### 响应时间要求
- **API接口** - 平均响应时间 < 200ms
- **页面加载** - 首屏加载时间 < 1s
- **文件解析** - 10MB文件解析时间 < 5s
- **数据库查询** - 单表查询 < 100ms

### 优化策略
```javascript
// 数据库查询优化
const orders = await Order.findAll({
  where: {
    status: 'pending'
  },
  include: [{
    model: Customer,
    attributes: ['id', 'name'] // 只查询需要的字段
  }],
  limit: 20,
  offset: (page - 1) * 20,
  order: [['created_at', 'DESC']]
});

// 缓存策略
const redis = require('redis');
const client = redis.createClient();

const getCachedOrders = async (cacheKey) => {
  const cached = await client.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const orders = await Order.findAll();
  await client.setex(cacheKey, 300, JSON.stringify(orders)); // 5分钟缓存
  return orders;
};
```

### 监控指标
- **内存使用** - 保持在500MB以下
- **CPU使用率** - 平均 < 50%
- **并发连接** - 支持100+并发用户
- **错误率** - < 1%

## 📚 文档维护

### 文档更新原则
1. **代码变更必须更新文档** - 确保文档与代码同步
2. **API变更必须更新接口文档** - 版本兼容性说明
3. **新功能必须补充使用说明** - 详细的操作指南
4. **定期审查文档** - 每月检查文档准确性

### 文档审查清单
- [ ] API接口文档是否最新
- [ ] 数据库变更是否已记录
- [ ] 部署步骤是否准确
- [ ] 错误码定义是否完整
- [ ] 示例代码是否可运行

---

**遵循本开发契约，确保项目的高质量和可维护性** 📋✨