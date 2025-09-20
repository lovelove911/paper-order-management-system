-- 论文订单管理系统 - 数据库初始化脚本
-- @description: 创建数据库和基础配置

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `paper_order_system`
DEFAULT CHARACTER SET utf8mb4
DEFAULT COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE `paper_order_system`;

-- 创建系统用户（根据需要调整）
-- CREATE USER IF NOT EXISTS 'paper_admin'@'localhost' IDENTIFIED BY 'secure_password_123';
-- GRANT ALL PRIVILEGES ON paper_order_system.* TO 'paper_admin'@'localhost';
-- FLUSH PRIVILEGES;

-- 设置时区
SET time_zone = '+08:00';

-- 创建表结构
SOURCE tables.sql;

-- 插入初始数据
SOURCE seed.sql;

-- 创建索引
SOURCE indexes.sql;