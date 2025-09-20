# 数据库设计文档

> 论文订单财务管理系统数据库架构设计与数据字典

## 📋 目录

- [数据库概述](#数据库概述)
- [表结构设计](#表结构设计)
- [索引策略](#索引策略)
- [数据字典](#数据字典)
- [关系图](#关系图)
- [初始化脚本](#初始化脚本)
- [数据迁移](#数据迁移)
- [性能优化](#性能优化)
- [备份策略](#备份策略)

## 🗄️ 数据库概述

### 基础信息
- **数据库类型**: MySQL 5.7+
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **存储引擎**: InnoDB
- **数据库名**: `paper_order_system`

### 设计原则
- **规范化**: 遵循第三范式，避免数据冗余
- **完整性**: 外键约束保证数据一致性
- **可扩展性**: 预留扩展字段，支持业务增长
- **性能优化**: 合理索引设计，优化查询性能
- **审计追踪**: 完整的操作日志记录

## 📊 表结构设计

### 1. 客户表 (customers)

```sql
CREATE TABLE customers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '客户ID',
  name VARCHAR(100) NOT NULL COMMENT '客户姓名',
  phone VARCHAR(20) COMMENT '联系电话',
  email VARCHAR(100) COMMENT '邮箱地址',
  wechat VARCHAR(50) COMMENT '微信号',
  qq VARCHAR(20) COMMENT 'QQ号',
  address TEXT COMMENT '联系地址',
  notes TEXT COMMENT '备注信息',

  -- 统计字段
  order_count INT DEFAULT 0 COMMENT '订单数量',
  total_amount DECIMAL(10,2) DEFAULT 0.00 COMMENT '总消费金额',
  last_order_at TIMESTAMP NULL COMMENT '最后下单时间',

  -- 状态字段
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '客户状态',
  source VARCHAR(50) COMMENT '客户来源',
  level ENUM('bronze', 'silver', 'gold', 'platinum') DEFAULT 'bronze' COMMENT '客户等级',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）',

  -- 索引
  INDEX idx_customers_name (name),
  INDEX idx_customers_phone (phone),
  INDEX idx_customers_email (email),
  INDEX idx_customers_status (status),
  INDEX idx_customers_created_at (created_at),
  UNIQUE KEY uk_customers_phone (phone),
  UNIQUE KEY uk_customers_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户信息表';
```

### 2. 订单表 (orders)

```sql
CREATE TABLE orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '订单ID',
  order_number VARCHAR(50) NOT NULL COMMENT '订单编号',
  customer_id BIGINT NOT NULL COMMENT '客户ID',

  -- 订单基本信息
  title VARCHAR(200) NOT NULL COMMENT '论文标题',
  type VARCHAR(50) NOT NULL COMMENT '论文类型',
  subject VARCHAR(100) COMMENT '专业学科',
  word_count INT NOT NULL DEFAULT 0 COMMENT '字数要求',
  page_count INT COMMENT '页数要求',

  -- 价格信息
  quoted_price DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '报价',
  final_price DECIMAL(10,2) DEFAULT 0.00 COMMENT '最终价格',
  discount_amount DECIMAL(10,2) DEFAULT 0.00 COMMENT '折扣金额',

  -- 状态和优先级
  status ENUM('pending', 'confirmed', 'in_progress', 'review', 'revision', 'completed', 'delivered', 'cancelled')
    DEFAULT 'pending' COMMENT '订单状态',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium' COMMENT '优先级',

  -- 时间信息
  deadline TIMESTAMP NOT NULL COMMENT '截止时间',
  started_at TIMESTAMP NULL COMMENT '开始时间',
  completed_at TIMESTAMP NULL COMMENT '完成时间',
  delivered_at TIMESTAMP NULL COMMENT '交付时间',

  -- 分配信息
  assignee VARCHAR(100) COMMENT '负责人',
  assistant VARCHAR(100) COMMENT '助理',
  reviewer VARCHAR(100) COMMENT '审核人',

  -- 内容要求
  requirements TEXT COMMENT '详细要求',
  reference_materials TEXT COMMENT '参考资料',
  special_notes TEXT COMMENT '特殊备注',

  -- 进度信息
  progress INT DEFAULT 0 COMMENT '完成进度(0-100)',
  quality_score INT COMMENT '质量评分(1-5)',

  -- 财务汇总
  total_paid DECIMAL(10,2) DEFAULT 0.00 COMMENT '已收金额',
  total_cost DECIMAL(10,2) DEFAULT 0.00 COMMENT '总成本',
  profit DECIMAL(10,2) DEFAULT 0.00 COMMENT '利润',
  profit_rate DECIMAL(5,2) DEFAULT 0.00 COMMENT '利润率',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）',

  -- 外键约束
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE CASCADE,

  -- 索引
  INDEX idx_orders_customer_id (customer_id),
  INDEX idx_orders_status (status),
  INDEX idx_orders_priority (priority),
  INDEX idx_orders_assignee (assignee),
  INDEX idx_orders_deadline (deadline),
  INDEX idx_orders_created_at (created_at),
  INDEX idx_orders_customer_status (customer_id, status),
  INDEX idx_orders_status_deadline (status, deadline),
  UNIQUE KEY uk_orders_number (order_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单信息表';
```

### 3. 收款记录表 (payments)

```sql
CREATE TABLE payments (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '收款记录ID',
  order_id BIGINT NOT NULL COMMENT '订单ID',

  -- 收款信息
  amount DECIMAL(10,2) NOT NULL COMMENT '收款金额',
  payment_method ENUM('cash', 'alipay', 'wechat', 'bank_transfer', 'other') NOT NULL COMMENT '收款方式',
  payment_type ENUM('deposit', 'interim', 'final', 'refund') DEFAULT 'deposit' COMMENT '收款类型',

  -- 凭证信息
  transaction_id VARCHAR(100) COMMENT '交易流水号',
  receipt_number VARCHAR(100) COMMENT '收据编号',
  receipt_image VARCHAR(500) COMMENT '收款凭证图片',

  -- 时间信息
  paid_at TIMESTAMP NOT NULL COMMENT '收款时间',
  confirmed_at TIMESTAMP NULL COMMENT '确认时间',

  -- 状态信息
  status ENUM('pending', 'confirmed', 'failed', 'refunded') DEFAULT 'pending' COMMENT '收款状态',
  notes TEXT COMMENT '备注说明',

  -- 操作信息
  created_by VARCHAR(100) COMMENT '创建人',
  confirmed_by VARCHAR(100) COMMENT '确认人',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）',

  -- 外键约束
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,

  -- 索引
  INDEX idx_payments_order_id (order_id),
  INDEX idx_payments_method (payment_method),
  INDEX idx_payments_type (payment_type),
  INDEX idx_payments_status (status),
  INDEX idx_payments_paid_at (paid_at),
  INDEX idx_payments_order_status (order_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收款记录表';
```

### 4. 支出记录表 (expenses)

```sql
CREATE TABLE expenses (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '支出记录ID',
  order_id BIGINT COMMENT '关联订单ID（可选）',

  -- 支出信息
  amount DECIMAL(10,2) NOT NULL COMMENT '支出金额',
  expense_type VARCHAR(50) NOT NULL COMMENT '支出类型',
  category_id BIGINT COMMENT '支出分类ID',
  description TEXT NOT NULL COMMENT '支出说明',

  -- 凭证信息
  receipt_number VARCHAR(100) COMMENT '凭证编号',
  receipt_image VARCHAR(500) COMMENT '凭证图片',
  invoice_number VARCHAR(100) COMMENT '发票号码',

  -- 时间信息
  expense_date DATE NOT NULL COMMENT '支出日期',

  -- 审批信息
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审批状态',
  approved_by VARCHAR(100) COMMENT '审批人',
  approved_at TIMESTAMP NULL COMMENT '审批时间',

  -- 操作信息
  created_by VARCHAR(100) NOT NULL COMMENT '创建人',
  notes TEXT COMMENT '备注信息',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）',

  -- 外键约束
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (category_id) REFERENCES finance_categories(id) ON DELETE SET NULL ON UPDATE CASCADE,

  -- 索引
  INDEX idx_expenses_order_id (order_id),
  INDEX idx_expenses_type (expense_type),
  INDEX idx_expenses_category_id (category_id),
  INDEX idx_expenses_date (expense_date),
  INDEX idx_expenses_status (status),
  INDEX idx_expenses_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支出记录表';
```

### 5. 财务分类表 (finance_categories)

```sql
CREATE TABLE finance_categories (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(100) NOT NULL COMMENT '分类名称',
  type ENUM('income', 'expense') NOT NULL COMMENT '分类类型',
  parent_id BIGINT COMMENT '父级分类ID',
  description TEXT COMMENT '分类描述',
  sort_order INT DEFAULT 0 COMMENT '排序号',

  -- 状态信息
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  -- 外键约束
  FOREIGN KEY (parent_id) REFERENCES finance_categories(id) ON DELETE SET NULL ON UPDATE CASCADE,

  -- 索引
  INDEX idx_categories_type (type),
  INDEX idx_categories_parent_id (parent_id),
  INDEX idx_categories_active (is_active),
  INDEX idx_categories_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='财务分类表';
```

### 6. 订单日志表 (order_logs)

```sql
CREATE TABLE order_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志ID',
  order_id BIGINT NOT NULL COMMENT '订单ID',

  -- 操作信息
  action VARCHAR(100) NOT NULL COMMENT '操作类型',
  operator VARCHAR(100) NOT NULL COMMENT '操作人',
  description TEXT COMMENT '操作描述',

  -- 变更信息
  field_name VARCHAR(100) COMMENT '变更字段',
  old_value TEXT COMMENT '原值',
  new_value TEXT COMMENT '新值',

  -- 额外信息
  ip_address VARCHAR(45) COMMENT 'IP地址',
  user_agent TEXT COMMENT '用户代理',
  extra_data JSON COMMENT '额外数据',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',

  -- 外键约束
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,

  -- 索引
  INDEX idx_logs_order_id (order_id),
  INDEX idx_logs_action (action),
  INDEX idx_logs_operator (operator),
  INDEX idx_logs_created_at (created_at),
  INDEX idx_logs_order_action (order_id, action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单操作日志表';
```

### 7. 文件管理表 (files)

```sql
CREATE TABLE files (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '文件ID',

  -- 关联信息
  entity_type ENUM('order', 'customer', 'payment', 'expense') NOT NULL COMMENT '关联实体类型',
  entity_id BIGINT NOT NULL COMMENT '关联实体ID',

  -- 文件信息
  filename VARCHAR(255) NOT NULL COMMENT '文件名',
  original_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
  file_path VARCHAR(500) NOT NULL COMMENT '文件路径',
  file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
  mime_type VARCHAR(100) COMMENT 'MIME类型',
  file_extension VARCHAR(10) COMMENT '文件扩展名',

  -- 分类信息
  file_type ENUM('document', 'image', 'archive', 'other') DEFAULT 'document' COMMENT '文件类型',
  category VARCHAR(50) COMMENT '文件分类',
  description TEXT COMMENT '文件描述',

  -- 状态信息
  status ENUM('uploading', 'completed', 'failed', 'deleted') DEFAULT 'completed' COMMENT '文件状态',
  is_public BOOLEAN DEFAULT FALSE COMMENT '是否公开',

  -- 操作信息
  uploaded_by VARCHAR(100) COMMENT '上传人',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  deleted_at TIMESTAMP NULL COMMENT '删除时间（软删除）',

  -- 索引
  INDEX idx_files_entity (entity_type, entity_id),
  INDEX idx_files_type (file_type),
  INDEX idx_files_status (status),
  INDEX idx_files_uploaded_by (uploaded_by),
  INDEX idx_files_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文件管理表';
```

### 8. 系统配置表 (system_configs)

```sql
CREATE TABLE system_configs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '配置ID',
  config_key VARCHAR(100) NOT NULL COMMENT '配置键',
  config_value TEXT COMMENT '配置值',
  config_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string' COMMENT '配置类型',
  category VARCHAR(50) DEFAULT 'general' COMMENT '配置分类',
  description TEXT COMMENT '配置说明',

  -- 状态信息
  is_public BOOLEAN DEFAULT FALSE COMMENT '是否公开配置',
  is_editable BOOLEAN DEFAULT TRUE COMMENT '是否可编辑',

  -- 审计字段
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',

  -- 索引
  UNIQUE KEY uk_configs_key (config_key),
  INDEX idx_configs_category (category),
  INDEX idx_configs_public (is_public)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';
```

## 🔗 表关系图

```
customers (1) -----> (N) orders
    |
    +----------------> (N) files

orders (1) --------> (N) payments
   |
   +----------------> (N) expenses
   |
   +----------------> (N) order_logs
   |
   +----------------> (N) files

finance_categories (1) -> (N) expenses
                  |
                  +----> (N) finance_categories (自关联)

files 可关联多种实体类型 (orders, customers, payments, expenses)
```

## 📖 数据字典

### 枚举值定义

#### 订单状态 (order_status)
| 值 | 说明 | 描述 |
|---|------|------|
| pending | 待确认 | 订单已创建，等待确认 |
| confirmed | 已确认 | 订单已确认，等待开始 |
| in_progress | 进行中 | 订单正在处理中 |
| review | 待审核 | 等待质量审核 |
| revision | 待修改 | 需要修改完善 |
| completed | 已完成 | 订单已完成 |
| delivered | 已交付 | 已交付给客户 |
| cancelled | 已取消 | 订单已取消 |

#### 优先级 (priority)
| 值 | 说明 | 描述 |
|---|------|------|
| low | 低 | 普通订单 |
| medium | 中 | 默认优先级 |
| high | 高 | 重要订单 |
| urgent | 紧急 | 加急订单 |

#### 收款方式 (payment_method)
| 值 | 说明 | 描述 |
|---|------|------|
| cash | 现金 | 现金收款 |
| alipay | 支付宝 | 支付宝收款 |
| wechat | 微信 | 微信收款 |
| bank_transfer | 银行转账 | 银行转账 |
| other | 其他 | 其他方式 |

#### 收款类型 (payment_type)
| 值 | 说明 | 描述 |
|---|------|------|
| deposit | 定金 | 订单定金 |
| interim | 中期款 | 中期付款 |
| final | 尾款 | 最终付款 |
| refund | 退款 | 退款记录 |

### 字段命名规范

#### 通用字段
- `id` - 主键ID，BIGINT类型
- `created_at` - 创建时间，TIMESTAMP类型
- `updated_at` - 更新时间，TIMESTAMP类型
- `deleted_at` - 删除时间，软删除标记

#### 金额字段
- `amount` - 金额，DECIMAL(10,2)类型
- `price` - 价格，DECIMAL(10,2)类型
- `cost` - 成本，DECIMAL(10,2)类型
- `profit` - 利润，DECIMAL(10,2)类型

#### 状态字段
- `status` - 状态，ENUM类型
- `is_active` - 是否启用，BOOLEAN类型
- `is_public` - 是否公开，BOOLEAN类型

## 📝 初始化脚本

### 创建数据库
```sql
-- 创建数据库
CREATE DATABASE paper_order_system
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE paper_order_system;
```

### 初始化财务分类数据
```sql
-- 插入默认财务分类
INSERT INTO finance_categories (name, type, description, sort_order) VALUES
('人工成本', 'expense', '写作、编辑、校对等人工费用', 1),
('运营成本', 'expense', '办公、设备、网络等运营费用', 2),
('营销成本', 'expense', '广告、推广等营销费用', 3),
('其他支出', 'expense', '其他杂项支出', 4),
('订单收入', 'income', '订单业务收入', 1),
('其他收入', 'income', '其他收入来源', 2);
```

### 初始化系统配置
```sql
-- 插入系统配置
INSERT INTO system_configs (config_key, config_value, config_type, category, description) VALUES
('system.name', '论文订单管理系统', 'string', 'system', '系统名称'),
('system.version', '1.0.0', 'string', 'system', '系统版本'),
('order.default_priority', 'medium', 'string', 'order', '默认订单优先级'),
('payment.default_method', 'alipay', 'string', 'payment', '默认收款方式'),
('file.max_size', '10485760', 'number', 'file', '文件上传最大尺寸(字节)'),
('file.allowed_types', '["xlsx","docx","pdf","txt","jpg","png"]', 'json', 'file', '允许的文件类型');
```

## 🔧 索引策略

### 主要查询场景
1. **订单列表查询** - 按状态、客户、时间范围查询
2. **客户订单查询** - 按客户ID查询其所有订单
3. **财务报表查询** - 按时间范围查询收支数据
4. **日志查询** - 按订单ID查询操作日志

### 复合索引设计
```sql
-- 订单查询优化
ALTER TABLE orders ADD INDEX idx_orders_status_deadline (status, deadline);
ALTER TABLE orders ADD INDEX idx_orders_customer_status (customer_id, status);
ALTER TABLE orders ADD INDEX idx_orders_assignee_status (assignee, status);

-- 财务查询优化
ALTER TABLE payments ADD INDEX idx_payments_date_status (paid_at, status);
ALTER TABLE expenses ADD INDEX idx_expenses_date_type (expense_date, expense_type);

-- 日志查询优化
ALTER TABLE order_logs ADD INDEX idx_logs_order_time (order_id, created_at);
```

## 🚀 性能优化

### 查询优化建议
1. **分页查询使用LIMIT** - 避免大量数据返回
2. **合理使用JOIN** - 避免不必要的关联查询
3. **索引覆盖** - 尽量使用覆盖索引
4. **查询缓存** - 对频繁查询使用缓存

### 分区策略
```sql
-- 按时间分区订单表（适用于大数据量场景）
ALTER TABLE orders
PARTITION BY RANGE (YEAR(created_at)) (
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION p2025 VALUES LESS THAN (2026)
);
```

### 存储优化
```sql
-- 定期清理软删除数据
CREATE EVENT evt_cleanup_deleted_records
ON SCHEDULE EVERY 1 MONTH
DO
  BEGIN
    DELETE FROM order_logs WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
    DELETE FROM customers WHERE deleted_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
    DELETE FROM orders WHERE deleted_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
  END;
```

## 💾 备份策略

### 定期备份脚本
```bash
#!/bin/bash
# 数据库备份脚本

DB_NAME="paper_order_system"
DB_USER="root"
DB_PASS="password"
BACKUP_DIR="/var/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 执行备份
mysqldump -u$DB_USER -p$DB_PASS \
  --single-transaction \
  --lock-tables=false \
  --routines \
  --triggers \
  $DB_NAME > $BACKUP_DIR/${DB_NAME}_${DATE}.sql

# 压缩备份文件
gzip $BACKUP_DIR/${DB_NAME}_${DATE}.sql

# 删除7天前的备份
find $BACKUP_DIR -name "${DB_NAME}_*.sql.gz" -mtime +7 -delete
```

### 增量备份
```sql
-- 启用二进制日志
SET GLOBAL log_bin = ON;
SET GLOBAL binlog_format = ROW;
SET GLOBAL expire_logs_days = 7;
```

## 🔍 监控和维护

### 性能监控查询
```sql
-- 查看表大小
SELECT
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'paper_order_system'
ORDER BY (data_length + index_length) DESC;

-- 查看索引使用情况
SELECT
  table_name,
  index_name,
  cardinality
FROM information_schema.statistics
WHERE table_schema = 'paper_order_system'
ORDER BY cardinality DESC;
```

### 数据完整性检查
```sql
-- 检查外键约束
SELECT * FROM orders WHERE customer_id NOT IN (SELECT id FROM customers);
SELECT * FROM payments WHERE order_id NOT IN (SELECT id FROM orders);
SELECT * FROM expenses WHERE order_id IS NOT NULL AND order_id NOT IN (SELECT id FROM orders);
```

---

**数据库设计文档持续更新，确保数据架构的稳定性和扩展性** 🗄️✨