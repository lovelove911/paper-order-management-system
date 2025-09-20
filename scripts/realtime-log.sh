#!/bin/bash

# 实时日志更新脚本 - 简化版
# 直接从当前后台进程获取日志并更新到 server-test.log

LOG_FILE="/Users/chenguanxi/Desktop/简化订单管理系统/server-test.log"

echo "🚀 实时日志更新脚本启动"
echo "📁 日志文件: $LOG_FILE"
echo "⏰ 开始时间: $(date)"
echo "🔄 每5秒更新一次日志 (按 Ctrl+C 停止)"
echo ""

# 初始化日志文件
cat > "$LOG_FILE" << EOF
# 实时服务器日志 - $(date)
# 自动更新中...
# ================================================================

EOF

# 创建更新函数
update_log() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')

    # 检查服务器状态
    if curl -s http://localhost:4000/health > /dev/null 2>&1; then
        echo "[$timestamp] ✅ 服务器运行正常 (端口: 4000)" >> "$LOG_FILE"

        # 获取服务器信息
        local health_info=$(curl -s http://localhost:4000/health 2>/dev/null)
        if [ $? -eq 0 ]; then
            echo "[$timestamp] 📊 健康状态: $health_info" >> "$LOG_FILE"
        fi

        # 检查活跃连接
        local connections=$(lsof -i :4000 2>/dev/null | grep ESTABLISHED | wc -l | tr -d ' ')
        if [ "$connections" -gt 0 ]; then
            echo "[$timestamp] 🔗 活跃连接: $connections 个" >> "$LOG_FILE"
        fi

        # 获取简单的统计信息
        local stats=$(curl -s http://localhost:4000/api/v1/statistics/overview 2>/dev/null)
        if [ $? -eq 0 ]; then
            echo "[$timestamp] 📈 系统统计: $stats" >> "$LOG_FILE"
        fi

    else
        echo "[$timestamp] ❌ 服务器无响应或已停止" >> "$LOG_FILE"
        echo "❌ 服务器似乎已停止，日志更新终止"
        exit 1
    fi

    echo "[$timestamp] ---" >> "$LOG_FILE"
}

# 清理函数
cleanup() {
    echo ""
    echo "🛑 停止实时日志更新"
    echo "$(date '+%Y-%m-%d %H:%M:%S') 📝 日志更新停止" >> "$LOG_FILE"
    echo "📄 最终日志已保存到: $LOG_FILE"
    exit 0
}

# 设置信号处理
trap cleanup SIGINT SIGTERM

# 主循环
counter=0
while true; do
    update_log
    counter=$((counter + 1))
    echo "✅ 第 $counter 次更新完成 ($(date '+%H:%M:%S'))"
    sleep 5
done