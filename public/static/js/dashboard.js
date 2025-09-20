/**
 * 论文订单管理系统 - 现代化仪表板功能
 * @description: 现代化仪表板数据加载和交互功能
 * Version: 2.0 - 现代化重构版本
 */

const Dashboard = {
  refreshInterval: null,
  systemStartTime: Date.now(),

  /**
   * 初始化现代化仪表板
   */
  async init() {
    console.log('初始化现代化仪表板...');

    // 清除现有刷新间隔
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }

    // 初始化快速操作按钮事件
    this.initQuickActions();

    // 初始化图表事件处理
    this.initChartEvents();

    // 初始化系统状态监控
    this.initSystemMonitoring();

    // 初始化主趋势图表
    this.initMainTrendChart();

    // 加载数据
    await this.loadData();

    // 加载趋势图表数据
    await this.loadTrendChartData();

    // 设置自动刷新
    this.refreshInterval = setInterval(() => {
      this.loadData();
      this.updateSystemUptime();
    }, CONFIG.REFRESH_INTERVAL);

    // 保存到全局状态
    AppState.refreshIntervals.dashboard = this.refreshInterval;

    // 更新最后刷新时间
    this.updateLastRefreshTime();
  },

  /**
   * 加载所有现代化仪表板数据
   */
  async loadData() {
    try {
      await Promise.all([
        this.loadStatistics(),
        this.loadRecentOrders(),
        this.loadUrgentAlerts()
      ]);
      this.updateLastRefreshTime();
    } catch (error) {
      console.error('仪表板数据加载失败:', error);
      this.showGlobalError('数据加载失败，请稍后重试');
    }
  },

  /**
   * 加载统计数据
   */
  async loadStatistics() {
    try {
      const response = await API.get('/statistics/overview');
      const data = response.data;

      this.updateStatisticsCards(data);
    } catch (error) {
      console.error('加载统计数据失败:', error);
      this.showStatisticsError();
    }
  },

  /**
   * 更新现代化统计卡片
   */
  updateStatisticsCards(data) {
    // 总订单数
    const totalOrders = data.orders?.byStatus?.reduce((sum, status) => sum + status.count, 0) || 0;
    this.animateCountUp('total-orders', totalOrders, { duration: 2 });
    this.updateMiniChart('orders-mini-chart', data.orders?.trend || []);

    // 总收入
    const totalRevenue = data.revenue?.amount || 0;
    this.animateCountUp('total-revenue', totalRevenue, {
      duration: 2.5,
      prefix: '¥',
      decimal: '.',
      separator: ','
    });
    this.updateMiniChart('revenue-mini-chart', data.revenue?.trend || []);

    // 本月利润
    const monthlyProfit = data.profit?.amount || 0;
    this.animateCountUp('monthly-profit', monthlyProfit, {
      duration: 3,
      prefix: '¥',
      decimal: '.',
      separator: ','
    });
    this.updateMiniChart('profit-mini-chart', data.profit?.trend || []);

    // 待处理订单数
    const pendingOrders = data.orders?.byStatus?.find(s => s.status === 'pending')?.count || 0;
    this.animateCountUp('pending-orders', pendingOrders, { duration: 2.2 });
    this.updateMiniChart('pending-mini-chart', data.orders?.pendingTrend || []);

    // 触发现代化统计卡片动画
    this.animateStatsCards();
  },

  /**
   * CountUp数字动画
   */
  animateCountUp(elementId, endValue, options = {}) {
    const element = document.getElementById(elementId);
    if (!element || typeof Animations === 'undefined') {
      // 降级处理：直接设置文本
      if (options.prefix || options.suffix) {
        element.textContent = (options.prefix || '') + endValue.toLocaleString() + (options.suffix || '');
      } else {
        element.textContent = endValue.toLocaleString();
      }
      return;
    }

    // 使用Animations组件的animateCounter方法
    Animations.animateCounter(element, endValue, options);
  },

  /**
   * 统计卡片动画效果
   */
  animateStatsCards() {
    if (typeof Animations !== 'undefined') {
      Animations.animateStatsCards();
    }
  },

  /**
   * 显示统计数据错误
   */
  showStatisticsError() {
    const elements = ['total-orders', 'total-revenue', 'monthly-profit', 'pending-orders'];
    elements.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = '加载失败';
        element.classList.add('text-danger');
      }
    });

    // 显示错误提示
    if (typeof ModernUI !== 'undefined') {
      ModernUI.showError('数据加载失败', '无法获取统计数据，请稍后重试');
    }
  },

  /**
   * 加载最近订单（现代化版本）
   */
  async loadRecentOrders() {
    const container = document.getElementById('recent-orders-modern');
    if (!container) {
      console.warn('未找到最近订单容器元素: recent-orders-modern');
      return;
    }

    this.showModernLoading(container, '加载最新订单数据...');

    try {
      const response = await API.get('/orders', {
        page: 1,
        limit: 8,
        sortBy: 'created_at',
        sortOrder: 'DESC'
      });

      const orders = response.data?.items || [];
      this.renderRecentOrdersModern(orders);
    } catch (error) {
      console.error('加载最近订单失败:', error);
      if (container) {
        container.innerHTML = '<div class="text-center text-danger p-4"><i class="fas fa-exclamation-triangle me-2"></i>加载失败</div>';
      }
    }
  },

  /**
   * 渲染最近订单（现代化版本）
   */
  renderRecentOrdersModern(orders) {
    const container = document.getElementById('recent-orders-modern');

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="activity-empty">
          <i class="fas fa-inbox fa-2x mb-3 text-muted"></i>
          <p class="text-muted mb-0">暂无最近订单数据</p>
        </div>
      `;
      return;
    }

    const html = orders.map((order, index) => `
      <div class="activity-item animate__animated animate__fadeInUp" style="animation-delay: ${index * 100}ms">
        <div class="activity-indicator ${this.getActivityIndicatorClass(order.status)}"></div>
        <div class="activity-content">
          <div class="activity-header">
            <div class="activity-title">
              <a href="#orders?id=${order.id}" class="text-decoration-none fw-medium">
                ${order.order_number}
              </a>
              <span class="status-badge modern ${Utils.getStatusClass(order.status)} ms-2">
                ${Utils.getStatusText(order.status)}
              </span>
            </div>
            <div class="activity-meta">
              <span class="price-tag">${Utils.formatCurrency(order.final_price)}</span>
            </div>
          </div>
          <div class="activity-details">
            <div class="detail-item">
              <i class="fas fa-user me-1"></i>
              <span>${order.customer_wechat || '未知客户'}</span>
            </div>
            <div class="detail-item">
              <i class="fas fa-file-alt me-1"></i>
              <span class="text-truncate" title="${order.title}">${order.title}</span>
            </div>
            <div class="detail-item deadline">
              <i class="fas fa-clock me-1"></i>
              <span class="${this.getDeadlineClass(order.deadline)}">
                ${Utils.formatDate(order.deadline, 'MM-DD HH:mm')}
              </span>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    container.innerHTML = html;
  },

  /**
   * 获取截止时间样式类
   */
  getDeadlineClass(deadline) {
    if (!deadline) return '';

    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffHours = (deadlineDate - now) / (1000 * 60 * 60);

    if (diffHours < 0) return 'text-danger'; // 已过期
    if (diffHours < 24) return 'text-warning'; // 24小时内
    if (diffHours < 72) return 'text-info'; // 3天内
    return '';
  },

  /**
   * 加载重要提醒（现代化版本）
   */
  async loadUrgentAlerts() {
    const container = document.getElementById('urgent-alerts-modern');
    if (!container) {
      console.warn('未找到重要提醒容器元素: urgent-alerts-modern');
      return;
    }

    this.showModernLoading(container, '检查重要提醒...');

    try {
      // 并行获取各种提醒数据
      const [overdueOrders, urgentOrders] = await Promise.all([
        this.getOverdueOrders(),
        this.getUrgentOrders()
      ]);

      const alerts = [
        ...overdueOrders,
        ...urgentOrders
      ];

      this.renderAlertsModern(alerts);
    } catch (error) {
      console.error('加载提醒失败:', error);
      if (container) {
        container.innerHTML = '<div class="alert-error"><i class="fas fa-exclamation-triangle me-2"></i>加载失败</div>';
      }
    }
  },

  /**
   * 获取逾期订单
   */
  async getOverdueOrders() {
    try {
      const response = await API.get('/orders', {
        overdue: 'true',
        limit: 5
      });

      return (response.data?.items || []).map(order => ({
        type: 'urgent',
        title: '逾期订单',
        message: `订单 ${order.order_number} 已逾期`,
        link: `#orders?id=${order.id}`,
        time: order.deadline
      }));
    } catch (error) {
      console.error('获取逾期订单失败:', error);
      return [];
    }
  },

  /**
   * 获取紧急订单
   */
  async getUrgentOrders() {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const response = await API.get('/orders', {
        deadlineBefore: tomorrow.toISOString(),
        limit: 5
      });

      return (response.data?.items || []).map(order => ({
        type: 'important',
        title: '即将到期',
        message: `订单 ${order.order_number} 将于明日到期`,
        link: `#orders?id=${order.id}`,
        time: order.deadline
      }));
    } catch (error) {
      console.error('获取紧急订单失败:', error);
      return [];
    }
  },


  /**
   * 渲染提醒列表（现代化版本）
   */
  renderAlertsModern(alerts) {
    const container = document.getElementById('urgent-alerts-modern');

    if (alerts.length === 0) {
      container.innerHTML = `
        <div class="alert-empty">
          <i class="fas fa-check-circle fa-2x mb-3 text-success"></i>
          <p class="text-muted mb-0">暂无重要提醒</p>
          <small class="text-muted">系统运行正常</small>
        </div>
      `;
      return;
    }

    // 按类型和时间排序
    alerts.sort((a, b) => {
      const typeOrder = { urgent: 0, important: 1, normal: 2 };
      const typeCompare = typeOrder[a.type] - typeOrder[b.type];
      if (typeCompare !== 0) return typeCompare;

      return new Date(a.time) - new Date(b.time);
    });

    const html = alerts.map((alert, index) => `
      <div class="modern-alert-item alert-${alert.type} animate__animated animate__fadeInRight" style="animation-delay: ${index * 150}ms">
        <div class="alert-indicator">
          <i class="fas ${this.getAlertIcon(alert.type)}"></i>
        </div>
        <div class="alert-content">
          <div class="alert-header">
            <span class="alert-title">${alert.title}</span>
            <span class="alert-time">${Utils.formatDate(alert.time, 'MM-DD HH:mm')}</span>
          </div>
          <div class="alert-message">${alert.message}</div>
          <div class="alert-actions">
            <a href="${alert.link}" class="btn btn-sm btn-modern-outline">
              <i class="fas fa-external-link-alt me-1"></i>查看详情
            </a>
          </div>
        </div>
      </div>
    `).join('');

    container.innerHTML = html;
  },

  /**
   * 初始化快速操作按钮事件
   */
  initQuickActions() {
    // 使用事件委托处理快速操作按钮
    document.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;

      const action = actionBtn.dataset.action;
      this.handleQuickAction(action, actionBtn);
    });
  },

  /**
   * 处理快速操作
   */
  handleQuickAction(action, button) {
    switch (action) {
      case 'refresh-dashboard':
        refreshDashboard();
        break;
      case 'show-add-order-modal':
        if (typeof Orders !== 'undefined') {
          Orders.showCreateModal();
        }
        break;
      case 'show-upload-modal':
        if (typeof Orders !== 'undefined') {
          Orders.showBatchParseModal();
        }
        break;
      case 'navigate-finance':
        App.showSection('finance');
        break;
      default:
        console.log('未知的快速操作:', action);
    }
  },

  /**
   * 初始化系统监控
   */
  initSystemMonitoring() {
    this.updateSystemUptime();
    // 每分钟更新一次系统运行时间
    setInterval(() => {
      this.updateSystemUptime();
    }, 60000);
  },

  /**
   * 更新系统运行时间
   */
  updateSystemUptime() {
    const uptimeElement = document.getElementById('system-uptime');
    if (uptimeElement) {
      const uptime = Date.now() - this.systemStartTime;
      const days = Math.floor(uptime / (1000 * 60 * 60 * 24));
      const hours = Math.floor((uptime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        uptimeElement.textContent = `${days}天 ${hours}小时`;
      } else if (hours > 0) {
        uptimeElement.textContent = `${hours}小时 ${minutes}分钟`;
      } else {
        uptimeElement.textContent = `${minutes}分钟`;
      }
    }
  },

  /**
   * 更新最后刷新时间
   */
  updateLastRefreshTime() {
    const timeElement = document.querySelector('#last-update-time .time');
    if (timeElement) {
      timeElement.textContent = new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }
  },

  /**
   * 显示现代化加载状态
   */
  showModernLoading(container, message) {
    if (container) {
      container.innerHTML = `
        <div class="modern-loading">
          <div class="loading-spinner"></div>
          <span class="loading-text">${message}</span>
        </div>
      `;
    }
  },

  /**
   * 显示全局错误
   */
  showGlobalError(message) {
    if (typeof ModernUI !== 'undefined') {
      ModernUI.showError('数据加载失败', message);
    } else {
      console.error(message);
    }
  },

  /**
   * 获取活动指示器样式类
   */
  getActivityIndicatorClass(status) {
    const statusMap = {
      pending: 'indicator-warning',
      confirmed: 'indicator-info',
      in_progress: 'indicator-primary',
      review: 'indicator-warning',
      revision: 'indicator-danger',
      completed: 'indicator-success',
      delivered: 'indicator-success',
      cancelled: 'indicator-danger'
    };
    return statusMap[status] || 'indicator-default';
  },

  /**
   * 获取提醒图标
   */
  getAlertIcon(type) {
    const iconMap = {
      urgent: 'fa-exclamation-triangle',
      important: 'fa-info-circle',
      normal: 'fa-bell'
    };
    return iconMap[type] || 'fa-bell';
  },

  /**
   * 更新迷你图表（使用现代图表系统）
   */
  updateMiniChart(chartId, data) {
    if (typeof ModernChartSystem === 'undefined') {
      console.warn('现代图表系统未加载，使用降级方案');
      this.updateMiniChartFallback(chartId, data);
      return;
    }

    // 使用现代化图表系统创建迷你图表
    ModernChartSystem.createMiniChart(chartId, data, 'area');
  },

  /**
   * 迷你图表降级方案
   */
  updateMiniChartFallback(chartId, data) {
    const canvas = document.getElementById(chartId);
    if (!canvas || !data || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth || 100;
    const height = canvas.offsetHeight || 40;

    canvas.width = width;
    canvas.height = height;

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    // 绘制简单的趋势线
    if (data.length > 1) {
      const max = Math.max(...data);
      const min = Math.min(...data);
      const range = max - min || 1;

      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.beginPath();

      data.forEach((value, index) => {
        const x = (index / (data.length - 1)) * width;
        const y = height - ((value - min) / range) * height;

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    }
  },

  /**
   * 初始化主趋势图表
   */
  initMainTrendChart() {
    const canvas = document.getElementById('dashboard-trend-chart');
    if (!canvas || typeof ModernChartSystem === 'undefined') return;

    // 模拟数据（实际应用中从API获取）
    const chartData = {
      labels: ['一月', '二月', '三月', '四月', '五月', '六月', '七月'],
      datasets: [{
        label: '订单数量',
        data: [65, 59, 80, 81, 56, 55, 40],
        borderColor: '#6366f1',
        backgroundColor: '#6366f1',
        borderWidth: 3,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: '#6366f1'
      }]
    };

    this.mainChart = ModernChartSystem.createTrendChart('dashboard-trend-chart', chartData, {
      grid: {
        color: 'rgba(255, 255, 255, 0.1)',
        lineWidth: 1
      }
    });
  },

  /**
   * 更新主趋势图表数据
   */
  updateMainTrendChart(data) {
    if (this.mainChart && data) {
      this.mainChart.update(data);
    }
  },

  /**
   * 加载趋势图表数据
   */
  async loadTrendChartData() {
    try {
      const response = await API.get('/statistics/trends', {
        period: this.selectedPeriod || 7
      });

      const trendsData = response.data;
      if (trendsData) {
        this.updateMainTrendChart(trendsData);
      }
    } catch (error) {
      console.error('加载趋势数据失败:', error);
      // 使用模拟数据作为降级
      this.initMainTrendChart();
    }
  },

  /**
   * 处理图表时间段切换
   */
  handleChartPeriodChange(period) {
    this.selectedPeriod = period;

    // 更新按钮状态
    document.querySelectorAll('[data-period]').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-period="${period}"]`)?.classList.add('active');

    // 重新加载图表数据
    this.loadTrendChartData();
  },

  /**
   * 初始化图表事件处理
   */
  initChartEvents() {
    // 图表时间段切换
    document.addEventListener('click', (e) => {
      const periodBtn = e.target.closest('[data-period]');
      if (periodBtn) {
        const period = parseInt(periodBtn.dataset.period);
        this.handleChartPeriodChange(period);
      }
    });
  },

  /**
   * 销毁仪表板
   */
  destroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }
};

/**
 * 刷新仪表板数据
 */
function refreshDashboard() {
  if (typeof ModernUI !== 'undefined') {
    ModernUI.showLoading('刷新中...', '正在获取最新数据...');
  }

  Dashboard.loadData().then(() => {
    if (typeof ModernUI !== 'undefined') {
      ModernUI.hideLoading();
      ModernUI.showSuccess('刷新成功', '数据已更新');
    }
  }).catch(error => {
    console.error('刷新失败:', error);
    if (typeof ModernUI !== 'undefined') {
      ModernUI.hideLoading();
      ModernUI.showError('刷新失败', '请检查网络连接');
    }
  });
}

// 导出到全局
window.Dashboard = Dashboard;
window.refreshDashboard = refreshDashboard;