-- 论文订单管理系统 - 索引优化
-- @description: 创建额外的索引以提升查询性能

-- 客户表索引优化
CREATE INDEX `idx_customers_name` ON `customers` (`name`);
CREATE INDEX `idx_customers_contact` ON `customers` (`contact_person`);
CREATE INDEX `idx_customers_total_amount` ON `customers` (`total_amount` DESC);
CREATE INDEX `idx_customers_order_count` ON `customers` (`order_count` DESC);

-- 订单表复合索引
CREATE INDEX `idx_orders_customer_status` ON `orders` (`customer_id`, `status`);
CREATE INDEX `idx_orders_status_priority` ON `orders` (`status`, `priority`);
CREATE INDEX `idx_orders_deadline_status` ON `orders` (`deadline`, `status`);
CREATE INDEX `idx_orders_created_status` ON `orders` (`created_at`, `status`);
CREATE INDEX `idx_orders_price` ON `orders` (`final_price`);
CREATE INDEX `idx_orders_type` ON `orders` (`paper_type`);
CREATE INDEX `idx_orders_writer` ON `orders` (`assigned_writer`);

-- 收款记录表复合索引
CREATE INDEX `idx_payments_order_status` ON `payments` (`order_id`, `status`);
CREATE INDEX `idx_payments_date_status` ON `payments` (`paid_at`, `status`);
CREATE INDEX `idx_payments_method_status` ON `payments` (`payment_method`, `status`);
CREATE INDEX `idx_payments_type_status` ON `payments` (`payment_type`, `status`);
CREATE INDEX `idx_payments_amount` ON `payments` (`amount`);

-- 支出记录表复合索引
CREATE INDEX `idx_expenses_order_status` ON `expenses` (`order_id`, `status`);
CREATE INDEX `idx_expenses_category_status` ON `expenses` (`category_id`, `status`);
CREATE INDEX `idx_expenses_date_status` ON `expenses` (`expense_date`, `status`);
CREATE INDEX `idx_expenses_type_status` ON `expenses` (`expense_type`, `status`);
CREATE INDEX `idx_expenses_amount` ON `expenses` (`amount`);

-- 财务分类表索引
CREATE INDEX `idx_categories_type_status` ON `finance_categories` (`type`, `status`);
CREATE INDEX `idx_categories_parent_sort` ON `finance_categories` (`parent_id`, `sort_order`);

-- 订单日志表复合索引
CREATE INDEX `idx_logs_order_action` ON `order_logs` (`order_id`, `action`);
CREATE INDEX `idx_logs_created_action` ON `order_logs` (`created_at`, `action`);
CREATE INDEX `idx_logs_operator_created` ON `order_logs` (`operator`, `created_at`);

-- 文件管理表复合索引
CREATE INDEX `idx_files_entity_status` ON `files` (`entity_type`, `entity_id`, `status`);
CREATE INDEX `idx_files_type_status` ON `files` (`file_type`, `status`);
CREATE INDEX `idx_files_uploaded_created` ON `files` (`uploaded_by`, `created_at`);
CREATE INDEX `idx_files_size` ON `files` (`file_size`);

-- 全文搜索索引（用于搜索功能）
ALTER TABLE `customers` ADD FULLTEXT(`name`, `contact_person`, `notes`);
ALTER TABLE `orders` ADD FULLTEXT(`title`, `requirements`, `notes`);
ALTER TABLE `finance_categories` ADD FULLTEXT(`name`, `description`);

-- 统计查询优化索引
CREATE INDEX `idx_orders_stats` ON `orders` (`status`, `created_at`, `final_price`);
CREATE INDEX `idx_payments_stats` ON `payments` (`status`, `paid_at`, `amount`);
CREATE INDEX `idx_expenses_stats` ON `expenses` (`status`, `expense_date`, `amount`);

-- 软删除优化索引
CREATE INDEX `idx_customers_active` ON `customers` (`deleted_at`, `status`);
CREATE INDEX `idx_orders_active` ON `orders` (`deleted_at`, `status`);
CREATE INDEX `idx_payments_active` ON `payments` (`deleted_at`, `status`);
CREATE INDEX `idx_expenses_active` ON `expenses` (`deleted_at`, `status`);
CREATE INDEX `idx_files_active` ON `files` (`deleted_at`, `status`);