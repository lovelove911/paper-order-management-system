-- 论文订单管理系统 - 初始数据
-- @description: 插入系统初始数据和示例数据

-- 插入财务分类数据
INSERT INTO `finance_categories` (`name`, `type`, `parent_id`, `description`, `sort_order`, `status`) VALUES
-- 收入分类
('论文收入', 'income', NULL, '论文订单收入', 1, 'active'),
('本科论文', 'income', 1, '本科毕业论文收入', 11, 'active'),
('硕士论文', 'income', 1, '硕士学位论文收入', 12, 'active'),
('博士论文', 'income', 1, '博士学位论文收入', 13, 'active'),
('期刊论文', 'income', 1, '期刊发表论文收入', 14, 'active'),
('会议论文', 'income', 1, '会议论文收入', 15, 'active'),
('其他服务收入', 'income', NULL, '其他相关服务收入', 2, 'active'),

-- 支出分类
('写手费用', 'expense', NULL, '支付给写手的费用', 101, 'active'),
('本科写手费', 'expense', 8, '本科论文写手费用', 111, 'active'),
('硕士写手费', 'expense', 8, '硕士论文写手费用', 112, 'active'),
('博士写手费', 'expense', 8, '博士论文写手费用', 113, 'active'),
('期刊写手费', 'expense', 8, '期刊论文写手费用', 114, 'active'),
('平台费用', 'expense', NULL, '各类平台服务费用', 102, 'active'),
('查重费用', 'expense', 13, '论文查重检测费用', 121, 'active'),
('数据库费用', 'expense', 13, '文献数据库使用费', 122, 'active'),
('软件费用', 'expense', 13, '专业软件使用费', 123, 'active'),
('运营费用', 'expense', NULL, '日常运营相关费用', 103, 'active'),
('广告推广', 'expense', 17, '广告和推广费用', 131, 'active'),
('办公用品', 'expense', 17, '办公用品采购费用', 132, 'active'),
('其他费用', 'expense', NULL, '其他杂项费用', 104, 'active'),
('退款支出', 'expense', 20, '客户退款支出', 141, 'active');

-- 插入示例客户数据
INSERT INTO `customers` (`name`, `contact_person`, `phone`, `email`, `qq`, `wechat`, `level`, `order_count`, `total_amount`, `notes`, `status`) VALUES
('张三', '张三', '13800138001', 'zhangsan@example.com', '123456789', 'zhangsan_wx', 'bronze', 0, 0.00, '新客户', 'active'),
('李四', '李四', '13800138002', 'lisi@example.com', '987654321', 'lisi_wx', 'silver', 0, 0.00, '老客户，信誉良好', 'active'),
('王五', '王五', '13800138003', 'wangwu@example.com', '555666777', 'wangwu_wx', 'gold', 0, 0.00, 'VIP客户', 'active'),
('赵六', '赵六', '13800138004', 'zhaoliu@example.com', '111222333', 'zhaoliu_wx', 'bronze', 0, 0.00, '普通客户', 'active'),
('钱七', '钱七', '13800138005', 'qianqi@example.com', '444555666', 'qianqi_wx', 'platinum', 0, 0.00, '高级客户，长期合作', 'active');

-- 插入示例订单数据
INSERT INTO `orders` (`order_number`, `customer_id`, `title`, `subject`, `paper_type`, `word_count`, `requirements`, `original_price`, `discount_amount`, `final_price`, `status`, `priority`, `deadline`, `notes`, `created_by`) VALUES
('ORD20240101001', 1, '基于机器学习的股票价格预测研究', '计算机科学与技术', 'undergraduate', 8000, '需要包含数据分析和实验验证部分，要求使用Python实现', 800.00, 50.00, 750.00, 'processing', 'normal', DATE_ADD(NOW(), INTERVAL 7 DAY), '客户要求质量较高', 'system'),
('ORD20240101002', 2, '新能源汽车市场营销策略分析', '工商管理', 'master', 12000, '需要详细的市场调研数据和案例分析', 1500.00, 0.00, 1500.00, 'pending', 'high', DATE_ADD(NOW(), INTERVAL 14 DAY), '老客户订单，优先处理', 'system'),
('ORD20240101003', 3, '区块链技术在供应链管理中的应用', '信息管理', 'master', 15000, '要求有实际应用案例，技术实现细节要详细', 2000.00, 200.00, 1800.00, 'completed', 'normal', DATE_SUB(NOW(), INTERVAL 3 DAY), 'VIP客户，已完成', 'system'),
('ORD20240101004', 4, '环境保护法律制度完善研究', '法学', 'undergraduate', 6000, '需要结合最新的法律法规进行分析', 600.00, 0.00, 600.00, 'processing', 'low', DATE_ADD(NOW(), INTERVAL 10 DAY), '普通订单', 'system');

-- 插入示例收款记录
INSERT INTO `payments` (`order_id`, `amount`, `payment_method`, `payment_type`, `paid_at`, `status`, `confirmed_by`, `confirmed_at`, `notes`, `created_by`) VALUES
(1, 375.00, 'alipay', 'deposit', NOW(), 'confirmed', 'system', NOW(), '订单定金，支付宝收款', 'system'),
(2, 750.00, 'wechat', 'deposit', NOW(), 'confirmed', 'system', NOW(), '订单定金，微信收款', 'system'),
(3, 1800.00, 'bank_transfer', 'full', DATE_SUB(NOW(), INTERVAL 1 DAY), 'confirmed', 'system', DATE_SUB(NOW(), INTERVAL 1 DAY), 'VIP客户全款支付', 'system'),
(4, 300.00, 'alipay', 'deposit', NOW(), 'pending', NULL, NULL, '待确认收款', 'system');

-- 插入示例支出记录
INSERT INTO `expenses` (`order_id`, `category_id`, `amount`, `expense_type`, `description`, `expense_date`, `payment_method`, `status`, `approved_by`, `approved_at`, `notes`, `created_by`) VALUES
(3, 12, 1200.00, 'service_fee', '硕士论文写手费用', CURDATE(), 'alipay', 'approved', 'system', NOW(), '已完成订单的写手费用', 'system'),
(1, 14, 50.00, 'platform_fee', '论文查重费用', CURDATE(), 'wechat', 'approved', 'system', NOW(), '知网查重费用', 'system'),
(2, 18, 30.00, 'platform_fee', '广告推广费用', CURDATE(), 'alipay', 'pending', NULL, NULL, '百度推广费用', 'system');

-- 插入订单操作日志
INSERT INTO `order_logs` (`order_id`, `action`, `old_values`, `new_values`, `operator`, `operator_ip`, `notes`) VALUES
(1, 'created', NULL, '{"status": "pending", "created_by": "system"}', 'system', '127.0.0.1', '系统创建订单'),
(1, 'status_changed', '{"status": "pending"}', '{"status": "processing"}', 'system', '127.0.0.1', '订单状态变更为处理中'),
(2, 'created', NULL, '{"status": "pending", "created_by": "system"}', 'system', '127.0.0.1', '系统创建订单'),
(3, 'created', NULL, '{"status": "pending", "created_by": "system"}', 'system', '127.0.0.1', '系统创建订单'),
(3, 'status_changed', '{"status": "pending"}', '{"status": "processing"}', 'system', '127.0.0.1', '订单状态变更为处理中'),
(3, 'status_changed', '{"status": "processing"}', '{"status": "completed"}', 'system', '127.0.0.1', '订单完成'),
(4, 'created', NULL, '{"status": "pending", "created_by": "system"}', 'system', '127.0.0.1', '系统创建订单');

-- 更新客户统计数据
UPDATE `customers` c SET
  `order_count` = (SELECT COUNT(*) FROM `orders` o WHERE o.customer_id = c.id AND o.deleted_at IS NULL),
  `total_amount` = (SELECT COALESCE(SUM(p.amount), 0) FROM `payments` p JOIN `orders` o ON p.order_id = o.id WHERE o.customer_id = c.id AND p.status = 'confirmed' AND p.deleted_at IS NULL AND o.deleted_at IS NULL);

-- 更新订单已付金额
UPDATE `orders` o SET
  `paid_amount` = (SELECT COALESCE(SUM(p.amount), 0) FROM `payments` p WHERE p.order_id = o.id AND p.status = 'confirmed' AND p.deleted_at IS NULL)
WHERE o.deleted_at IS NULL;