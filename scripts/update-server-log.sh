#!/bin/bash

# 实时更新服务器日志脚本
# 将当前运行的服务器日志输出到 server-test.log 文件

LOG_FILE="/Users/chenguanxi/Desktop/简化订单管理系统/server-test.log"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "==================== 服务器日志实时更新脚本 ===================="
echo "项目目录: $PROJECT_DIR"
echo "日志文件: $LOG_FILE"
echo "开始时间: $(date)"
echo "=================================================================="

# 检查是否有运行中的 Node.js 服务器进程
echo "正在检查运行中的服务器进程..."

# 查找监听 4000 端口的 Node.js 进程
SERVER_PID=$(lsof -ti :4000 | grep -E '^[0-9]+$' | head -1)

if [ -z "$SERVER_PID" ]; then
    echo "❌ 未找到运行在端口 4000 的服务器进程"
    echo "请先启动服务器: PORT=4000 NODE_ENV=development node server/app.js"
    exit 1
fi

echo "✅ 找到服务器进程 PID: $SERVER_PID"

# 创建新的日志文件头部
cat > "$LOG_FILE" << EOF
# 服务器实时日志 - $(date)
# PID: $SERVER_PID
# 端口: 4000
# 环境: development
# ================================================================

EOF

echo "📝 已创建新的日志文件: $LOG_FILE"

# 使用 script 命令捕获服务器的实时输出
echo "🔄 开始实时监控服务器日志 (按 Ctrl+C 停止)..."
echo ""

# 创建一个临时文件来存储进程输出
TEMP_LOG="/tmp/server_output_$$.log"

# 使用 tail 命令监控当前服务器的日志输出
# 由于我们不能直接访问进程的 stdout，我们监控系统日志或创建一个监控循环

# 方法1: 监控现有的日志文件（如果存在）
if [ -f "$PROJECT_DIR/logs/app.log" ]; then
    echo "📖 监控现有日志文件: $PROJECT_DIR/logs/app.log"
    tail -f "$PROJECT_DIR/logs/app.log" >> "$LOG_FILE" &
    TAIL_PID=$!
    echo "日志监控进程 PID: $TAIL_PID"
else
    echo "📊 使用网络监控方式记录服务器活动..."

    # 方法2: 定期检查服务器状态并记录
    while true; do
        TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

        # 检查服务器是否仍在运行
        if ! kill -0 "$SERVER_PID" 2>/dev/null; then
            echo "[$TIMESTAMP] ❌ 服务器进程 $SERVER_PID 已停止" >> "$LOG_FILE"
            echo "❌ 服务器进程已停止，日志监控结束"
            break
        fi

        # 记录服务器状态
        if curl -s http://localhost:4000/health > /dev/null 2>&1; then
            echo "[$TIMESTAMP] ✅ 服务器健康检查通过 (PID: $SERVER_PID)" >> "$LOG_FILE"
        else
            echo "[$TIMESTAMP] ⚠️  服务器健康检查失败" >> "$LOG_FILE"
        fi

        # 记录当前连接数
        CONNECTIONS=$(lsof -i :4000 2>/dev/null | grep ESTABLISHED | wc -l)
        if [ "$CONNECTIONS" -gt 0 ]; then
            echo "[$TIMESTAMP] 🔗 活跃连接数: $CONNECTIONS" >> "$LOG_FILE"
        fi

        sleep 30  # 每30秒检查一次
    done
fi

# 清理函数
cleanup() {
    echo ""
    echo "🛑 停止日志监控..."
    if [ ! -z "$TAIL_PID" ] && kill -0 "$TAIL_PID" 2>/dev/null; then
        kill "$TAIL_PID"
        echo "已停止日志监控进程"
    fi
    echo "$(date) - 日志监控结束" >> "$LOG_FILE"
    echo "📄 日志文件已保存: $LOG_FILE"
    exit 0
}

# 设置信号处理
trap cleanup SIGINT SIGTERM

# 如果使用 tail 监控，等待其结束
if [ ! -z "$TAIL_PID" ]; then
    wait "$TAIL_PID"
fi

echo "日志监控脚本结束"