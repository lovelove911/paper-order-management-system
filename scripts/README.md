# 服务器日志实时更新脚本使用说明

## 📋 概述

本目录包含用于实时监控和更新服务器日志的脚本，自动将服务器状态和统计信息写入 `server-test.log` 文件。

## 📁 脚本列表

### 1. `realtime-log.sh` (推荐)
- **功能**: 实时监控服务器状态并更新日志
- **更新频率**: 每5秒
- **日志内容**: 健康状态、连接数、系统统计
- **使用方式**: 简单直接，适合日常监控

### 2. `capture-server-log.sh`
- **功能**: 捕获服务器日志并记录系统资源使用
- **更新频率**: 每10秒
- **日志内容**: 详细的系统资源和网络状态
- **使用方式**: 适合深度监控和性能分析

### 3. `update-server-log.sh`
- **功能**: 完整的日志监控解决方案
- **特点**: 支持多种监控模式
- **使用方式**: 适合生产环境

## 🚀 快速开始

### 启动实时日志监控

```bash
# 进入项目目录
cd /Users/chenguanxi/Desktop/简化订单管理系统

# 运行实时日志脚本 (推荐)
./scripts/realtime-log.sh

# 或者在后台运行
nohup ./scripts/realtime-log.sh > /dev/null 2>&1 &
```

### 停止日志监控

按 `Ctrl+C` 或发送 SIGINT 信号来优雅停止脚本。

## 📊 日志格式

生成的 `server-test.log` 文件包含以下信息：

```
# 实时服务器日志 - Sat Sep 20 15:42:20 CST 2025
# 自动更新中...
# ================================================================

[2025-09-20 15:42:20] ✅ 服务器运行正常 (端口: 4000)
[2025-09-20 15:42:20] 📊 健康状态: {"code":200,"message":"系统运行正常",...}
[2025-09-20 15:42:20] 🔗 活跃连接: 8 个
[2025-09-20 15:42:20] 📈 系统统计: {"orders":{"byStatus":[...]},...}
[2025-09-20 15:42:20] ---
```

## 🔧 配置选项

### 修改更新频率

编辑脚本中的 `sleep` 值：

```bash
# realtime-log.sh 中修改这一行
sleep 5  # 改为你想要的秒数
```

### 自定义日志路径

修改脚本中的 `LOG_FILE` 变量：

```bash
LOG_FILE="/path/to/your/custom/log/file.log"
```

## 🛠 故障排除

### 脚本无法执行
```bash
chmod +x scripts/*.sh
```

### 服务器未运行
确保服务器在端口4000上运行：
```bash
PORT=4000 NODE_ENV=development node server/app.js
```

### 日志文件权限问题
确保对目标目录有写入权限：
```bash
ls -la /Users/chenguanxi/Desktop/简化订单管理系统/
```

## 📈 监控指标

脚本监控以下指标：

- ✅ **服务器健康状态**: HTTP响应状态
- 🔗 **活跃连接数**: 当前WebSocket/HTTP连接
- 📊 **系统统计**: 订单数量、收入、支出等
- ⏱ **运行时间**: 服务器运行时长
- 💾 **数据库状态**: 连接状态

## 🔄 自动启动

### macOS 系统服务 (推荐)

创建 Launch Agent：

```bash
# 创建 plist 文件
cat > ~/Library/LaunchAgents/com.orderSystem.logMonitor.plist << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.orderSystem.logMonitor</string>
    <key>ProgramArguments</key>
    <array>
        <string>/Users/chenguanxi/Desktop/简化订单管理系统/scripts/realtime-log.sh</string>
    </array>
    <key>WorkingDirectory</key>
    <string>/Users/chenguanxi/Desktop/简化订单管理系统</string>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/tmp/log-monitor.out</string>
    <key>StandardErrorPath</key>
    <string>/tmp/log-monitor.err</string>
</dict>
</plist>
EOF

# 加载服务
launchctl load ~/Library/LaunchAgents/com.orderSystem.logMonitor.plist

# 启动服务
launchctl start com.orderSystem.logMonitor
```

### crontab 定时任务

```bash
# 编辑 crontab
crontab -e

# 添加以下行 (每分钟检查并启动)
* * * * * /Users/chenguanxi/Desktop/简化订单管理系统/scripts/realtime-log.sh
```

## 📝 使用示例

### 基本监控
```bash
./scripts/realtime-log.sh
```

### 后台运行
```bash
nohup ./scripts/realtime-log.sh > monitor.out 2>&1 &
```

### 定时运行
```bash
# 运行10分钟后自动停止
timeout 600 ./scripts/realtime-log.sh
```

## 📞 支持

如果遇到问题，请检查：

1. 服务器是否在端口4000运行
2. 脚本是否有执行权限
3. 目标目录是否有写入权限
4. 网络连接是否正常

---

**注意**: 这些脚本会持续访问服务器API来获取状态信息，请确保服务器能够处理额外的监控请求。