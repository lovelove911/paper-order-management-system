# 部署和运维文档

> 论文订单财务管理系统的完整部署指南与运维手册

## 📋 目录

- [环境要求](#环境要求)
- [安装部署](#安装部署)
- [配置管理](#配置管理)
- [数据库初始化](#数据库初始化)
- [启动服务](#启动服务)
- [反向代理配置](#反向代理配置)
- [SSL证书配置](#ssl证书配置)
- [备份策略](#备份策略)
- [监控告警](#监控告警)
- [日常维护](#日常维护)
- [故障排查](#故障排查)
- [性能优化](#性能优化)

## 🖥️ 环境要求

### 系统要求

#### 最低配置
- **CPU**: 1核心 1GHz
- **内存**: 2GB RAM
- **存储**: 20GB 可用空间
- **网络**: 100Mbps 带宽

#### 推荐配置
- **CPU**: 2核心 2.4GHz
- **内存**: 4GB RAM
- **存储**: 50GB SSD
- **网络**: 1Gbps 带宽

#### 操作系统支持
- Ubuntu 18.04 LTS / 20.04 LTS
- CentOS 7 / 8
- Rocky Linux 8
- macOS 10.14+
- Windows 10 / Server 2019

### 软件依赖

#### 必需软件
```bash
# Node.js环境
Node.js >= 14.0.0
npm >= 6.0.0

# 数据库
MySQL >= 5.7 或 MariaDB >= 10.3

# 进程管理器
PM2 >= 5.0.0

# 版本控制
Git >= 2.0.0
```

#### 可选软件
```bash
# 反向代理
Nginx >= 1.18

# 容器化
Docker >= 20.10
Docker Compose >= 1.29

# 监控工具
htop, iotop, netstat
```

## 🚀 安装部署

### 1. 系统准备

#### Ubuntu/Debian 系统
```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 安装基础工具
sudo apt install -y curl wget git build-essential

# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_14.x | sudo -E bash -
sudo apt install -y nodejs

# 验证安装
node --version
npm --version
```

#### CentOS/RHEL 系统
```bash
# 更新系统包
sudo yum update -y

# 安装基础工具
sudo yum groupinstall -y "Development Tools"
sudo yum install -y curl wget git

# 安装Node.js
curl -fsSL https://rpm.nodesource.com/setup_14.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node --version
npm --version
```

### 2. MySQL 安装配置

#### Ubuntu/Debian
```bash
# 安装MySQL
sudo apt install -y mysql-server mysql-client

# 安全配置
sudo mysql_secure_installation

# 启动并设置开机自启
sudo systemctl start mysql
sudo systemctl enable mysql
```

#### CentOS/RHEL
```bash
# 安装MySQL
sudo yum install -y mysql-server mysql

# 启动并设置开机自启
sudo systemctl start mysqld
sudo systemctl enable mysqld

# 获取临时密码
sudo grep 'temporary password' /var/log/mysqld.log

# 安全配置
sudo mysql_secure_installation
```

#### MySQL 数据库配置
```sql
-- 登录MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE paper_order_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'paper_user'@'localhost' IDENTIFIED BY 'your_secure_password';

-- 授权
GRANT ALL PRIVILEGES ON paper_order_system.* TO 'paper_user'@'localhost';
FLUSH PRIVILEGES;

-- 退出
EXIT;
```

### 3. 项目部署

#### 克隆项目
```bash
# 克隆代码仓库
git clone https://github.com/your-repo/paper-order-system.git
cd paper-order-system

# 或者使用压缩包部署
wget https://github.com/your-repo/paper-order-system/archive/main.zip
unzip main.zip
cd paper-order-system-main
```

#### 安装依赖
```bash
# 安装生产依赖
npm ci --only=production

# 安装PM2进程管理器
sudo npm install -g pm2
```

#### 创建必要目录
```bash
# 创建目录
mkdir -p logs uploads/temp uploads/parsed

# 设置权限
chmod 755 uploads
chmod 755 logs

# 创建日志文件
touch logs/access.log logs/error.log logs/app.log
```

## ⚙️ 配置管理

### 1. 环境配置文件

#### 创建 .env 文件
```bash
# 复制配置模板
cp .env.example .env

# 编辑配置文件
nano .env
```

#### 环境变量配置
```bash
# .env 文件内容
NODE_ENV=production
PORT=3000

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=paper_order_system
DB_USER=paper_user
DB_PASSWORD=your_secure_password

# 文件上传配置
UPLOAD_MAX_SIZE=10485760
UPLOAD_PATH=./uploads
ALLOWED_FILE_TYPES=.xlsx,.docx,.pdf,.txt,.jpg,.png

# 安全配置
SESSION_SECRET=your_random_secret_key_here
ENCRYPTION_KEY=your_32_character_encryption_key

# 邮件配置（可选）
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# 日志配置
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# 其他配置
TIMEZONE=Asia/Shanghai
COMPANY_NAME=您的工作室名称
```

### 2. 数据库配置

#### 配置文件 server/config/database.js
```javascript
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

module.exports = {
  development: {
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'paper_order_system',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    timezone: '+08:00',
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      timestamps: true,
      paranoid: true
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    timezone: '+08:00',
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      timestamps: true,
      paranoid: true
    },
    pool: {
      max: 20,
      min: 5,
      acquire: 30000,
      idle: 10000
    },
    logging: false
  }
};
```

### 3. PM2 配置

#### 创建 ecosystem.config.js
```javascript
module.exports = {
  apps: [{
    name: 'paper-order-system',
    script: './server/app.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    log_file: './logs/pm2.log',
    out_file: './logs/pm2-out.log',
    error_file: './logs/pm2-error.log',
    merge_logs: true,
    time: true,
    max_memory_restart: '500M',
    watch: false,
    ignore_watch: ['node_modules', 'logs', 'uploads'],
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
```

## 💾 数据库初始化

### 1. 运行数据库迁移

#### 安装 Sequelize CLI
```bash
npm install -g sequelize-cli
```

#### 执行迁移
```bash
# 运行数据库迁移
npx sequelize-cli db:migrate

# 运行种子数据（可选）
npx sequelize-cli db:seed:all
```

### 2. 手动初始化（备选方案）

#### 执行初始化SQL
```bash
# 直接执行SQL文件
mysql -u paper_user -p paper_order_system < database/init.sql

# 或者逐个执行表创建脚本
mysql -u paper_user -p paper_order_system < database/tables/customers.sql
mysql -u paper_user -p paper_order_system < database/tables/orders.sql
mysql -u paper_user -p paper_order_system < database/tables/payments.sql
mysql -u paper_user -p paper_order_system < database/tables/expenses.sql
```

### 3. 验证数据库

#### 检查表结构
```sql
-- 登录数据库
mysql -u paper_user -p paper_order_system

-- 查看所有表
SHOW TABLES;

-- 检查表结构
DESCRIBE customers;
DESCRIBE orders;
DESCRIBE payments;
DESCRIBE expenses;

-- 检查初始数据
SELECT * FROM finance_categories;
SELECT * FROM system_configs;
```

## 🚀 启动服务

### 1. 开发环境启动

```bash
# 直接启动
npm run dev

# 或者使用Node.js
node server/app.js
```

### 2. 生产环境启动

#### 使用PM2启动
```bash
# 启动应用
pm2 start ecosystem.config.js --env production

# 保存PM2配置
pm2 save

# 设置开机自启
pm2 startup
# 按提示执行生成的命令
```

#### PM2 常用命令
```bash
# 查看进程状态
pm2 status

# 查看日志
pm2 logs paper-order-system

# 重启应用
pm2 restart paper-order-system

# 停止应用
pm2 stop paper-order-system

# 删除应用
pm2 delete paper-order-system

# 监控面板
pm2 monit
```

### 3. 验证部署

#### 健康检查
```bash
# 检查服务状态
curl http://localhost:3000/api/v1/health

# 检查API响应
curl http://localhost:3000/api/v1/customers

# 检查静态文件
curl http://localhost:3000/
```

## 🔧 反向代理配置

### 1. Nginx 安装

#### Ubuntu/Debian
```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

#### CentOS/RHEL
```bash
sudo yum install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 2. Nginx 配置

#### 创建站点配置文件
```bash
sudo nano /etc/nginx/sites-available/paper-order-system
```

#### Nginx 配置内容
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # 日志配置
    access_log /var/log/nginx/paper-order-system-access.log;
    error_log /var/log/nginx/paper-order-system-error.log;

    # 客户端上传大小限制
    client_max_body_size 20M;

    # 静态文件服务
    location /static {
        alias /path/to/paper-order-system/public;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }

    # 上传文件服务
    location /uploads {
        alias /path/to/paper-order-system/uploads;
        expires 1h;
    }

    # API代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # 超时设置
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # 主页面代理
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 安全头设置
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}
```

#### 启用站点配置
```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/paper-order-system /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重新加载配置
sudo systemctl reload nginx
```

## 🔒 SSL证书配置

### 1. Let's Encrypt 免费证书

#### 安装 Certbot
```bash
# Ubuntu/Debian
sudo apt install -y certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install -y certbot python3-certbot-nginx
```

#### 申请证书
```bash
# 申请并自动配置证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 测试自动续期
sudo certbot renew --dry-run
```

### 2. 手动证书配置

#### 更新 Nginx 配置
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL证书配置
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # HSTS
    add_header Strict-Transport-Security "max-age=31536000" always;

    # 其他配置同上...
}

# HTTP重定向到HTTPS
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## 💾 备份策略

### 1. 数据库备份

#### 自动备份脚本
```bash
#!/bin/bash
# backup_database.sh

DB_NAME="paper_order_system"
DB_USER="paper_user"
DB_PASS="your_password"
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

echo "Database backup completed: ${DB_NAME}_${DATE}.sql.gz"
```

#### 设置定时任务
```bash
# 编辑crontab
crontab -e

# 添加每日备份任务（每天凌晨2点）
0 2 * * * /path/to/backup_database.sh

# 每周完整备份（每周日凌晨1点）
0 1 * * 0 /path/to/full_backup.sh
```

### 2. 文件备份

#### 文件备份脚本
```bash
#!/bin/bash
# backup_files.sh

SOURCE_DIR="/path/to/paper-order-system"
BACKUP_DIR="/var/backups/files"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份项目文件（排除node_modules和logs）
tar -czf $BACKUP_DIR/files_${DATE}.tar.gz \
    --exclude='node_modules' \
    --exclude='logs' \
    --exclude='.git' \
    -C $SOURCE_DIR .

# 删除30天前的文件备份
find $BACKUP_DIR -name "files_*.tar.gz" -mtime +30 -delete

echo "Files backup completed: files_${DATE}.tar.gz"
```

### 3. 恢复流程

#### 数据库恢复
```bash
# 恢复数据库
gunzip < backup_file.sql.gz | mysql -u paper_user -p paper_order_system

# 或者
mysql -u paper_user -p paper_order_system < backup_file.sql
```

#### 文件恢复
```bash
# 停止服务
pm2 stop paper-order-system

# 恢复文件
tar -xzf files_backup.tar.gz -C /path/to/paper-order-system/

# 重新安装依赖
cd /path/to/paper-order-system
npm ci --only=production

# 重启服务
pm2 start paper-order-system
```

## 📊 监控告警

### 1. 系统监控

#### 系统资源监控脚本
```bash
#!/bin/bash
# system_monitor.sh

LOG_FILE="/var/log/system_monitor.log"
DATE=$(date '+%Y-%m-%d %H:%M:%S')

# CPU使用率
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | awk -F'%' '{print $1}')

# 内存使用率
MEM_USAGE=$(free | grep Mem | awk '{printf "%.2f", $3/$2 * 100.0}')

# 磁盘使用率
DISK_USAGE=$(df -h / | awk 'NR==2{printf "%s", $5}' | sed 's/%//')

# 记录日志
echo "[$DATE] CPU: ${CPU_USAGE}%, Memory: ${MEM_USAGE}%, Disk: ${DISK_USAGE}%" >> $LOG_FILE

# 告警阈值检查
if (( $(echo "$CPU_USAGE > 80" | bc -l) )); then
    echo "警告: CPU使用率过高 ${CPU_USAGE}%" | mail -s "CPU告警" admin@yourcompany.com
fi

if (( $(echo "$MEM_USAGE > 85" | bc -l) )); then
    echo "警告: 内存使用率过高 ${MEM_USAGE}%" | mail -s "内存告警" admin@yourcompany.com
fi

if [ "$DISK_USAGE" -gt 85 ]; then
    echo "警告: 磁盘使用率过高 ${DISK_USAGE}%" | mail -s "磁盘告警" admin@yourcompany.com
fi
```

### 2. 应用监控

#### PM2 监控
```bash
# 安装PM2监控模块
pm2 install pm2-server-monit

# 查看实时监控
pm2 monit

# 生成监控报告
pm2 describe paper-order-system
```

#### 应用健康检查脚本
```bash
#!/bin/bash
# app_health_check.sh

APP_URL="http://localhost:3000/api/v1/health"
TIMEOUT=10

# 检查应用响应
RESPONSE=$(curl -s --max-time $TIMEOUT $APP_URL)
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time $TIMEOUT $APP_URL)

if [ "$HTTP_CODE" != "200" ]; then
    echo "应用健康检查失败，HTTP状态码: $HTTP_CODE"

    # 尝试重启应用
    pm2 restart paper-order-system

    # 发送告警邮件
    echo "应用已自动重启" | mail -s "应用故障告警" admin@yourcompany.com
fi
```

### 3. 日志监控

#### 错误日志监控
```bash
#!/bin/bash
# log_monitor.sh

LOG_FILE="/path/to/paper-order-system/logs/error.log"
LAST_CHECK_FILE="/tmp/last_log_check"
CURRENT_TIME=$(date +%s)

# 获取上次检查时间
if [ -f "$LAST_CHECK_FILE" ]; then
    LAST_CHECK=$(cat $LAST_CHECK_FILE)
else
    LAST_CHECK=0
fi

# 查找新的错误日志
NEW_ERRORS=$(awk -v start="$LAST_CHECK" '
    {
        gsub(/[\[\]]/, "", $1);
        if ($1 > start && /ERROR|FATAL/) print $0
    }
' $LOG_FILE)

if [ ! -z "$NEW_ERRORS" ]; then
    echo "发现新的错误日志:" | mail -s "错误日志告警" admin@yourcompany.com
    echo "$NEW_ERRORS" | mail -s "错误详情" admin@yourcompany.com
fi

# 更新检查时间
echo $CURRENT_TIME > $LAST_CHECK_FILE
```

## 🔧 日常维护

### 1. 定期维护任务

#### 创建维护脚本
```bash
#!/bin/bash
# maintenance.sh

echo "开始系统维护..."

# 清理临时文件
find /path/to/paper-order-system/uploads/temp -type f -mtime +1 -delete

# 清理旧日志文件
find /path/to/paper-order-system/logs -name "*.log" -mtime +30 -delete

# 优化数据库
mysql -u paper_user -p paper_order_system -e "OPTIMIZE TABLE customers, orders, payments, expenses;"

# 清理PM2日志
pm2 flush

# 检查磁盘空间
df -h

# 检查内存使用
free -h

echo "系统维护完成"
```

#### 设置维护计划
```bash
# 编辑crontab
crontab -e

# 每周日凌晨执行维护
0 3 * * 0 /path/to/maintenance.sh

# 每天清理临时文件
0 4 * * * find /path/to/paper-order-system/uploads/temp -type f -mtime +1 -delete
```

### 2. 更新部署流程

#### 应用更新脚本
```bash
#!/bin/bash
# update_app.sh

APP_DIR="/path/to/paper-order-system"
BACKUP_DIR="/var/backups/app"
DATE=$(date +%Y%m%d_%H%M%S)

echo "开始应用更新..."

# 创建备份
mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/app_backup_${DATE}.tar.gz -C $APP_DIR .

# 拉取最新代码
cd $APP_DIR
git pull origin main

# 安装/更新依赖
npm ci --only=production

# 运行数据库迁移
npx sequelize-cli db:migrate

# 重启应用
pm2 restart paper-order-system

echo "应用更新完成"
```

### 3. 日志管理

#### 日志轮转配置
```bash
# 创建logrotate配置
sudo nano /etc/logrotate.d/paper-order-system
```

```
/path/to/paper-order-system/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 nodejs nodejs
    postrotate
        pm2 reloadLogs
    endscript
}

/var/log/nginx/paper-order-system*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload nginx
    endscript
}
```

## ❗ 故障排查

### 1. 常见问题诊断

#### 应用无法启动
```bash
# 检查端口占用
netstat -tlnp | grep :3000

# 检查PM2状态
pm2 status

# 查看应用日志
pm2 logs paper-order-system --lines 100

# 检查数据库连接
mysql -u paper_user -p paper_order_system -e "SELECT 1;"
```

#### 数据库连接失败
```bash
# 检查MySQL服务状态
sudo systemctl status mysql

# 检查数据库配置
cat server/config/database.js

# 测试数据库连接
mysql -u paper_user -p -h localhost -P 3306 paper_order_system
```

#### 文件上传失败
```bash
# 检查上传目录权限
ls -la uploads/

# 检查磁盘空间
df -h

# 检查Nginx配置
sudo nginx -t
```

### 2. 性能问题排查

#### 慢查询分析
```sql
-- 开启慢查询日志
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL slow_query_log_file = '/var/log/mysql/slow.log';
SET GLOBAL long_query_time = 1;

-- 查看慢查询
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

#### 资源使用分析
```bash
# 查看进程资源使用
top -p $(pgrep -f "paper-order-system")

# 查看内存详情
cat /proc/$(pgrep -f "paper-order-system")/status

# 查看网络连接
netstat -an | grep :3000
```

### 3. 故障恢复流程

#### 紧急恢复步骤
```bash
# 1. 停止故障服务
pm2 stop paper-order-system

# 2. 备份当前状态
tar -czf emergency_backup_$(date +%Y%m%d_%H%M%S).tar.gz .

# 3. 恢复到上一个稳定版本
git reset --hard HEAD~1

# 4. 恢复数据库（如需要）
mysql -u paper_user -p paper_order_system < latest_backup.sql

# 5. 重启服务
pm2 start paper-order-system

# 6. 验证服务状态
curl http://localhost:3000/api/v1/health
```

## 🚀 性能优化

### 1. 数据库优化

#### 索引优化
```sql
-- 分析查询性能
EXPLAIN SELECT * FROM orders WHERE customer_id = 1 AND status = 'pending';

-- 添加复合索引
ALTER TABLE orders ADD INDEX idx_customer_status (customer_id, status);

-- 查看索引使用情况
SHOW INDEX FROM orders;
```

#### 配置优化
```ini
# /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
# 缓冲池大小（设置为内存的70-80%）
innodb_buffer_pool_size = 1G

# 日志文件大小
innodb_log_file_size = 256M

# 查询缓存
query_cache_type = 1
query_cache_size = 128M

# 连接数
max_connections = 200
```

### 2. 应用层优化

#### Node.js 性能调优
```javascript
// 启用生产模式
process.env.NODE_ENV = 'production';

// 增加内存限制
// node --max-old-space-size=4096 server/app.js

// 启用集群模式
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  require('./app.js');
}
```

### 3. 缓存策略

#### Redis 缓存配置（可选）
```javascript
const redis = require('redis');
const client = redis.createClient({
  host: 'localhost',
  port: 6379,
  db: 0
});

// 缓存查询结果
const cacheGet = async (key) => {
  const cached = await client.get(key);
  return cached ? JSON.parse(cached) : null;
};

const cacheSet = async (key, data, ttl = 300) => {
  await client.setex(key, ttl, JSON.stringify(data));
};
```

---

**完整的部署和运维文档确保系统稳定运行** 🚀📊