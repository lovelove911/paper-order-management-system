# API 接口文档

> 论文订单财务管理系统 REST API 接口详细说明

## 📋 目录

- [接口概述](#接口概述)
- [认证机制](#认证机制)
- [通用规范](#通用规范)
- [错误码定义](#错误码定义)
- [客户管理](#客户管理)
- [订单管理](#订单管理)
- [财务管理](#财务管理)
- [文件上传](#文件上传)
- [统计分析](#统计分析)
- [系统管理](#系统管理)

## 🌐 接口概述

### 基础信息
- **Base URL**: `http://localhost:3000/api/v1`
- **协议**: HTTP/HTTPS
- **数据格式**: JSON
- **字符编码**: UTF-8
- **时间格式**: Unix timestamp (毫秒)

### 版本控制
- **当前版本**: v1
- **版本策略**: URL路径版本控制
- **向后兼容**: 保持3个版本的向后兼容

## 🔐 认证机制

### Session 认证（当前版本）
```javascript
// 暂时不使用复杂的认证机制，后续可扩展
// 请求头示例
{
  "Content-Type": "application/json",
  "X-Requested-With": "XMLHttpRequest"
}
```

### 未来扩展（JWT）
```javascript
// 预留JWT认证接口
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

## 📝 通用规范

### 统一响应格式
```javascript
{
  "code": 200,              // 业务状态码
  "message": "success",     // 响应消息
  "data": {},              // 响应数据
  "timestamp": 1703123456789 // 时间戳
}
```

### 分页响应格式
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [...],         // 数据列表
    "pagination": {
      "page": 1,            // 当前页码
      "limit": 20,          // 每页条数
      "total": 100,         // 总记录数
      "totalPages": 5       // 总页数
    }
  },
  "timestamp": 1703123456789
}
```

### 请求参数规范
```javascript
// 查询参数
{
  "page": 1,               // 页码（默认1）
  "limit": 20,             // 每页条数（默认20，最大100）
  "sort": "created_at",    // 排序字段
  "order": "desc",         // 排序方向（asc/desc）
  "keyword": "搜索关键词",  // 搜索关键词
  "status": "pending"      // 状态筛选
}
```

## ⚠️ 错误码定义

### HTTP状态码
- `200` - 请求成功
- `201` - 创建成功
- `400` - 请求参数错误
- `401` - 未授权
- `403` - 禁止访问
- `404` - 资源不存在
- `500` - 服务器内部错误

### 业务错误码
```javascript
{
  // 通用错误码 1000-1999
  1000: "请求参数错误",
  1001: "必填参数缺失",
  1002: "参数格式错误",
  1003: "参数超出范围",

  // 客户相关 2000-2999
  2000: "客户不存在",
  2001: "客户已存在",
  2002: "客户信息验证失败",

  // 订单相关 3000-3999
  3000: "订单不存在",
  3001: "订单状态不允许该操作",
  3002: "订单已完成，无法修改",
  3003: "订单数据验证失败",

  // 财务相关 4000-4999
  4000: "收款记录不存在",
  4001: "收款金额超出订单总价",
  4002: "支出记录不存在",
  4003: "财务数据验证失败",

  // 文件相关 5000-5999
  5000: "文件上传失败",
  5001: "文件格式不支持",
  5002: "文件大小超出限制",
  5003: "文件解析失败",

  // 系统错误 9000-9999
  9000: "系统维护中",
  9001: "数据库连接失败",
  9999: "未知错误"
}
```

## 👥 客户管理

### 获取客户列表
```http
GET /api/v1/customers
```

**查询参数**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认1 |
| limit | number | 否 | 每页条数，默认20 |
| keyword | string | 否 | 搜索关键词（姓名、电话） |

**响应示例**
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": 1,
        "name": "张三",
        "phone": "13800138000",
        "email": "zhangsan@example.com",
        "orderCount": 5,
        "totalAmount": 2500.00,
        "createdAt": 1703123456789,
        "updatedAt": 1703123456789
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  },
  "timestamp": 1703123456789
}
```

### 获取客户详情
```http
GET /api/v1/customers/:id
```

**路径参数**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | 客户ID |

**响应示例**
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "notes": "优质客户",
    "orderCount": 5,
    "totalAmount": 2500.00,
    "recentOrders": [
      {
        "id": 10,
        "title": "毕业论文",
        "status": "completed",
        "amount": 500.00,
        "createdAt": 1703123456789
      }
    ],
    "createdAt": 1703123456789,
    "updatedAt": 1703123456789
  },
  "timestamp": 1703123456789
}
```

### 创建客户
```http
POST /api/v1/customers
```

**请求体**
```javascript
{
  "name": "李四",
  "phone": "13900139000",
  "email": "lisi@example.com",
  "notes": "新客户"
}
```

**响应示例**
```javascript
{
  "code": 201,
  "message": "客户创建成功",
  "data": {
    "id": 2,
    "name": "李四",
    "phone": "13900139000",
    "email": "lisi@example.com",
    "notes": "新客户",
    "createdAt": 1703123456789,
    "updatedAt": 1703123456789
  },
  "timestamp": 1703123456789
}
```

### 更新客户
```http
PUT /api/v1/customers/:id
```

**请求体**
```javascript
{
  "name": "李四（更新）",
  "phone": "13900139001",
  "email": "lisi_new@example.com",
  "notes": "重要客户"
}
```

### 删除客户
```http
DELETE /api/v1/customers/:id
```

**响应示例**
```javascript
{
  "code": 200,
  "message": "客户删除成功",
  "data": null,
  "timestamp": 1703123456789
}
```

## 📄 订单管理

### 获取订单列表
```http
GET /api/v1/orders
```

**查询参数**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码 |
| limit | number | 否 | 每页条数 |
| status | string | 否 | 状态筛选 |
| customerId | number | 否 | 客户ID筛选 |
| keyword | string | 否 | 搜索关键词 |
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |
| priority | string | 否 | 优先级筛选 |

**响应示例**
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": 1,
        "customerId": 1,
        "customerName": "张三",
        "title": "毕业论文",
        "type": "本科论文",
        "wordCount": 8000,
        "price": 800.00,
        "status": "in_progress",
        "priority": "high",
        "deadline": 1703999999999,
        "assignee": "编辑A",
        "progress": 60,
        "totalPaid": 400.00,
        "totalCost": 200.00,
        "profit": 200.00,
        "createdAt": 1703123456789,
        "updatedAt": 1703123456789
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  },
  "timestamp": 1703123456789
}
```

### 获取订单详情
```http
GET /api/v1/orders/:id
```

**响应示例**
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "customer": {
      "id": 1,
      "name": "张三",
      "phone": "13800138000",
      "email": "zhangsan@example.com"
    },
    "title": "毕业论文",
    "type": "本科论文",
    "subject": "计算机科学",
    "wordCount": 8000,
    "price": 800.00,
    "status": "in_progress",
    "priority": "high",
    "deadline": 1703999999999,
    "assignee": "编辑A",
    "requirements": "详细的论文要求...",
    "notes": "客户备注信息",
    "attachments": [
      {
        "id": 1,
        "filename": "requirements.docx",
        "url": "/uploads/requirements.docx",
        "size": 1024000
      }
    ],
    "payments": [
      {
        "id": 1,
        "amount": 400.00,
        "method": "微信",
        "paidAt": 1703123456789,
        "notes": "定金"
      }
    ],
    "expenses": [
      {
        "id": 1,
        "amount": 200.00,
        "type": "写作费用",
        "description": "初稿撰写",
        "date": 1703123456789
      }
    ],
    "logs": [
      {
        "id": 1,
        "action": "创建订单",
        "operator": "系统",
        "details": "订单创建成功",
        "createdAt": 1703123456789
      }
    ],
    "financialSummary": {
      "totalPaid": 400.00,
      "totalCost": 200.00,
      "profit": 200.00,
      "profitRate": 25.00
    },
    "createdAt": 1703123456789,
    "updatedAt": 1703123456789
  },
  "timestamp": 1703123456789
}
```

### 创建订单
```http
POST /api/v1/orders
```

**请求体**
```javascript
{
  "customerId": 1,
  "title": "硕士毕业论文",
  "type": "硕士论文",
  "subject": "计算机科学",
  "wordCount": 15000,
  "price": 1500.00,
  "deadline": 1703999999999,
  "priority": "high",
  "assignee": "编辑B",
  "requirements": "详细的论文要求说明...",
  "notes": "客户特殊要求"
}
```

### 更新订单
```http
PUT /api/v1/orders/:id
```

### 更新订单状态
```http
PATCH /api/v1/orders/:id/status
```

**请求体**
```javascript
{
  "status": "completed",
  "notes": "订单完成，质量良好"
}
```

**状态枚举**
- `pending` - 待开始
- `in_progress` - 进行中
- `review` - 待审核
- `revision` - 待修改
- `completed` - 已完成
- `delivered` - 已交付
- `cancelled` - 已取消

### 删除订单
```http
DELETE /api/v1/orders/:id
```

## 💰 财务管理

### 添加收款记录
```http
POST /api/v1/orders/:orderId/payments
```

**请求体**
```javascript
{
  "amount": 500.00,
  "method": "支付宝",
  "paidAt": 1703123456789,
  "notes": "尾款",
  "receiptNumber": "PAY20241201001"
}
```

### 获取收款记录
```http
GET /api/v1/orders/:orderId/payments
```

### 更新收款记录
```http
PUT /api/v1/payments/:id
```

### 删除收款记录
```http
DELETE /api/v1/payments/:id
```

### 添加支出记录
```http
POST /api/v1/orders/:orderId/expenses
```

**请求体**
```javascript
{
  "amount": 300.00,
  "type": "写作费用",
  "category": "人工成本",
  "description": "论文撰写费用",
  "date": 1703123456789,
  "receipt": "expense_receipt.jpg"
}
```

### 获取支出记录
```http
GET /api/v1/orders/:orderId/expenses
```

### 财务统计
```http
GET /api/v1/finance/statistics
```

**查询参数**
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |
| type | string | 否 | 统计类型（daily/monthly/yearly） |

**响应示例**
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "summary": {
      "totalRevenue": 50000.00,
      "totalCost": 30000.00,
      "totalProfit": 20000.00,
      "profitRate": 40.00,
      "orderCount": 100,
      "avgOrderValue": 500.00
    },
    "trends": [
      {
        "date": "2024-12-01",
        "revenue": 1500.00,
        "cost": 900.00,
        "profit": 600.00,
        "orderCount": 3
      }
    ],
    "topCustomers": [
      {
        "customerId": 1,
        "customerName": "张三",
        "totalAmount": 5000.00,
        "orderCount": 10
      }
    ],
    "expenseCategories": [
      {
        "category": "写作费用",
        "amount": 15000.00,
        "percentage": 50.00
      }
    ]
  },
  "timestamp": 1703123456789
}
```

## 📂 文件上传

### 上传文件
```http
POST /api/v1/upload
```

**请求格式**: `multipart/form-data`

**表单字段**
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | file | 是 | 上传的文件 |
| type | string | 否 | 文件类型 |
| orderId | number | 否 | 关联订单ID |

**响应示例**
```javascript
{
  "code": 200,
  "message": "文件上传成功",
  "data": {
    "id": 1,
    "filename": "document.xlsx",
    "originalName": "订单列表.xlsx",
    "size": 1024000,
    "mimetype": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "url": "/uploads/1703123456789-document.xlsx",
    "uploadedAt": 1703123456789
  },
  "timestamp": 1703123456789
}
```

### 解析文件
```http
POST /api/v1/upload/parse
```

**请求体**
```javascript
{
  "fileId": 1,
  "parseType": "orders" // orders/customers
}
```

**响应示例**
```javascript
{
  "code": 200,
  "message": "文件解析成功",
  "data": {
    "parseId": "parse_123456",
    "totalRows": 100,
    "successCount": 95,
    "failureCount": 5,
    "results": [
      {
        "row": 1,
        "status": "success",
        "data": {
          "customerName": "王五",
          "title": "学期论文",
          "wordCount": 3000,
          "price": 300.00
        }
      },
      {
        "row": 2,
        "status": "error",
        "error": "客户姓名不能为空",
        "data": {
          "customerName": "",
          "title": "毕业设计"
        }
      }
    ],
    "preview": [
      // 前10条成功解析的数据预览
    ]
  },
  "timestamp": 1703123456789
}
```

### 确认导入
```http
POST /api/v1/upload/import
```

**请求体**
```javascript
{
  "parseId": "parse_123456",
  "importRows": [1, 3, 4, 5], // 要导入的行号
  "skipErrors": true
}
```

## 📊 统计分析

### 订单统计
```http
GET /api/v1/statistics/orders
```

**响应示例**
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "statusDistribution": {
      "pending": 10,
      "in_progress": 25,
      "completed": 50,
      "delivered": 45
    },
    "priorityDistribution": {
      "low": 30,
      "medium": 60,
      "high": 40
    },
    "monthlyTrend": [
      {
        "month": "2024-12",
        "count": 30,
        "revenue": 15000.00
      }
    ],
    "averageCompletionTime": 7.5, // 天
    "onTimeDeliveryRate": 92.5 // 百分比
  },
  "timestamp": 1703123456789
}
```

### 财务统计
```http
GET /api/v1/statistics/finance
```

### 客户统计
```http
GET /api/v1/statistics/customers
```

## 🔧 系统管理

### 系统健康检查
```http
GET /api/v1/health
```

**响应示例**
```javascript
{
  "code": 200,
  "message": "系统运行正常",
  "data": {
    "status": "healthy",
    "timestamp": 1703123456789,
    "version": "1.0.0",
    "uptime": 3600, // 秒
    "database": "connected",
    "memory": {
      "used": "256MB",
      "total": "512MB"
    }
  },
  "timestamp": 1703123456789
}
```

### 获取配置信息
```http
GET /api/v1/config
```

### 清理临时文件
```http
POST /api/v1/admin/cleanup
```

## 📝 接口调用示例

### JavaScript (fetch)
```javascript
// 获取订单列表
const getOrders = async (page = 1, status = '') => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '20'
    });

    if (status) {
      params.append('status', status);
    }

    const response = await fetch(`/api/v1/orders?${params}`);
    const result = await response.json();

    if (result.code === 200) {
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('获取订单失败:', error);
    throw error;
  }
};

// 创建订单
const createOrder = async (orderData) => {
  try {
    const response = await fetch('/api/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();

    if (result.code === 201) {
      return result.data;
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    console.error('创建订单失败:', error);
    throw error;
  }
};
```

### jQuery Ajax
```javascript
// 更新订单状态
$.ajax({
  url: `/api/v1/orders/${orderId}/status`,
  method: 'PATCH',
  data: JSON.stringify({
    status: 'completed',
    notes: '订单完成'
  }),
  contentType: 'application/json',
  success: function(result) {
    if (result.code === 200) {
      console.log('状态更新成功');
    }
  },
  error: function(xhr, status, error) {
    console.error('状态更新失败:', error);
  }
});
```

## 🔄 版本更新记录

### v1.0.0 (2024-12-XX)
- 初始版本发布
- 基础CRUD接口
- 文件上传和解析
- 财务管理接口
- 统计分析接口

### 未来版本计划
- v1.1.0: 添加JWT认证
- v1.2.0: 添加WebSocket实时通知
- v1.3.0: 添加高级搜索和筛选
- v2.0.0: 重构API结构，GraphQL支持

---

**API文档持续更新中，如有疑问请联系开发团队** 🚀