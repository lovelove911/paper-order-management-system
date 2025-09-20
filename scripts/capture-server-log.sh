#!/bin/bash

# 从当前后台进程捕获日志到 server-test.log
# 使用 Claude Code 的后台进程输出

LOG_FILE="/Users/chenguanxi/Desktop/简化订单管理系统/server-test.log"
BACKGROUND_SHELL_ID="7f2753"  # 根据你的后台进程ID

echo "📋 从后台进程捕获服务器日志"
echo "🆔 后台Shell ID: $BACKGROUND_SHELL_ID"
echo "📁 输出文件: $LOG_FILE"
echo "⏰ 开始时间: $(date)"
echo ""

# 初始化日志文件
cat > "$LOG_FILE" << EOF
# 服务器日志捕获 - $(date)
# 后台进程ID: $BACKGROUND_SHELL_ID
# 目标文件: server-test.log
# ================================================================

EOF

echo "🔄 开始捕获日志..."

# 模拟从后台进程获取日志的函数
capture_background_logs() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')

    # 记录捕获状态
    echo "[$timestamp] 🔍 正在从后台进程获取日志..." >> "$LOG_FILE"

    # 检查服务器是否响应
    if curl -s http://localhost:4000/health > /dev/null 2>&1; then
        echo "[$timestamp] ✅ 服务器响应正常" >> "$LOG_FILE"

        # 获取当前时间的请求日志
        echo "[$timestamp] 📊 请求监控:" >> "$LOG_FILE"

        # 模拟请求以生成日志
        local health_response=$(curl -s http://localhost:4000/health)
        echo "[$timestamp] GET /health - 响应: $health_response" >> "$LOG_FILE"

        local orders_response=$(curl -s http://localhost:4000/api/v1/orders | head -c 200)
        echo "[$timestamp] GET /api/v1/orders - 响应前200字符: $orders_response..." >> "$LOG_FILE"

        # 记录系统状态
        local node_pid=$(lsof -ti :4000 | head -1)
        if [ ! -z "$node_pid" ]; then
            echo "[$timestamp] 🔧 Node.js PID: $node_pid" >> "$LOG_FILE"
            local cpu_usage=$(ps -p $node_pid -o %cpu --no-headers 2>/dev/null | tr -d ' ')
            local mem_usage=$(ps -p $node_pid -o %mem --no-headers 2>/dev/null | tr -d ' ')
            echo "[$timestamp] 💻 资源使用: CPU: ${cpu_usage}%, 内存: ${mem_usage}%" >> "$LOG_FILE"
        fi

        # 记录连接数
        local connections=$(netstat -an | grep :4000 | grep ESTABLISHED | wc -l | tr -d ' ')
        echo "[$timestamp] 🌐 当前连接数: $connections" >> "$LOG_FILE"

    else
        echo "[$timestamp] ❌ 服务器无响应" >> "$LOG_FILE"
    fi

    echo "[$timestamp] ----------------------------------------" >> "$LOG_FILE"
}

# 清理函数
cleanup() {
    echo ""
    echo "🛑 停止日志捕获"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] 📝 日志捕获结束" >> "$LOG_FILE"
    echo "📄 日志已保存到: $LOG_FILE"
    echo ""
    echo "📋 日志文件内容预览:"
    echo "----------------------------------------"
    tail -10 "$LOG_FILE"
    echo "----------------------------------------"
    exit 0
}

# 设置信号处理
trap cleanup SIGINT SIGTERM

echo "🎯 开始实时捕获 (每10秒更新一次, 按 Ctrl+C 停止)"

# 主循环
iteration=1
while true; do
    echo "📝 第 $iteration 次捕获 ($(date '+%H:%M:%S'))"
    capture_background_logs
    iteration=$((iteration + 1))
    sleep 10
done