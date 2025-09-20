/**
 * 现代化图表系统
 * @description: 轻量级图表组件，专为仪表盘数据可视化设计
 * Version: 1.0 - 现代化仪表盘配套组件
 */

const ModernChartSystem = {
  // 图表实例缓存
  chartInstances: new Map(),

  // 默认配置
  defaultConfig: {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 800,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    colors: {
      primary: '#6366f1',
      success: '#10b981',
      warning: '#f59e0b',
      danger: '#ef4444',
      info: '#3b82f6',
      gradient: {
        primary: ['#667eea', '#764ba2'],
        success: ['#4facfe', '#00f2fe'],
        warning: ['#ffecd2', '#fcb69f']
      }
    }
  },

  /**
   * 初始化图表系统
   */
  init() {
    console.log('初始化现代化图表系统...');
    this.setupCanvasResizeObserver();
  },

  /**
   * 创建趋势图表
   */
  createTrendChart(canvasId, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      console.warn(`画布元素未找到: ${canvasId}`);
      return null;
    }

    const config = {
      ...this.defaultConfig,
      ...options
    };

    const chart = this.renderTrendChart(canvas, data, config);
    this.chartInstances.set(canvasId, chart);

    return chart;
  },

  /**
   * 渲染趋势图表
   */
  renderTrendChart(canvas, data, config) {
    const ctx = canvas.getContext('2d');
    const { width, height } = this.getCanvasSize(canvas);

    // 设置画布尺寸
    this.setCanvasSize(canvas, width, height);

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    // 绘制网格
    this.drawGrid(ctx, width, height, config);

    // 绘制数据线
    this.drawDataLines(ctx, data, width, height, config);

    // 绘制数据点
    this.drawDataPoints(ctx, data, width, height, config);

    // 绘制渐变填充
    this.drawGradientFill(ctx, data, width, height, config);

    return {
      canvas,
      update: (newData) => this.updateChart(canvas, newData, config),
      destroy: () => this.destroyChart(canvas)
    };
  },

  /**
   * 绘制网格
   */
  drawGrid(ctx, width, height, config) {
    const gridConfig = config.grid || {};
    const stepX = width / 6; // 7个点
    const stepY = height / 4; // 5条线

    ctx.strokeStyle = gridConfig.color || 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = gridConfig.lineWidth || 1;
    ctx.setLineDash(gridConfig.dash || [2, 2]);

    // 绘制垂直网格线
    for (let i = 1; i < 6; i++) {
      const x = stepX * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // 绘制水平网格线
    for (let i = 1; i < 4; i++) {
      const y = stepY * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.setLineDash([]);
  },

  /**
   * 绘制数据线
   */
  drawDataLines(ctx, data, width, height, config) {
    if (!data.datasets || data.datasets.length === 0) return;

    data.datasets.forEach((dataset, index) => {
      const values = dataset.data || [];
      if (values.length < 2) return;

      const max = Math.max(...values);
      const min = Math.min(...values);
      const range = max - min || 1;

      ctx.strokeStyle = dataset.borderColor || config.colors.primary;
      ctx.lineWidth = dataset.borderWidth || 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      values.forEach((value, i) => {
        const x = (i / (values.length - 1)) * width;
        const y = height - ((value - min) / range) * (height * 0.8) - (height * 0.1);

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
    });
  },

  /**
   * 绘制数据点
   */
  drawDataPoints(ctx, data, width, height, config) {
    if (!data.datasets || data.datasets.length === 0) return;

    data.datasets.forEach((dataset, index) => {
      const values = dataset.data || [];
      if (values.length === 0) return;

      const max = Math.max(...values);
      const min = Math.min(...values);
      const range = max - min || 1;

      ctx.fillStyle = dataset.pointBackgroundColor || dataset.borderColor || config.colors.primary;

      values.forEach((value, i) => {
        const x = (i / (values.length - 1)) * width;
        const y = height - ((value - min) / range) * (height * 0.8) - (height * 0.1);

        ctx.beginPath();
        ctx.arc(x, y, dataset.pointRadius || 4, 0, 2 * Math.PI);
        ctx.fill();

        // 添加白色边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    });
  },

  /**
   * 绘制渐变填充
   */
  drawGradientFill(ctx, data, width, height, config) {
    if (!data.datasets || data.datasets.length === 0) return;

    data.datasets.forEach((dataset, index) => {
      if (!dataset.fill) return;

      const values = dataset.data || [];
      if (values.length < 2) return;

      const max = Math.max(...values);
      const min = Math.min(...values);
      const range = max - min || 1;

      // 创建渐变
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      const gradientColors = config.colors.gradient.primary;
      gradient.addColorStop(0, `${gradientColors[0]}40`);
      gradient.addColorStop(1, `${gradientColors[1]}10`);

      ctx.fillStyle = gradient;
      ctx.beginPath();

      // 绘制填充区域
      values.forEach((value, i) => {
        const x = (i / (values.length - 1)) * width;
        const y = height - ((value - min) / range) * (height * 0.8) - (height * 0.1);

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      // 闭合路径到底部
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
    });
  },

  /**
   * 创建迷你图表
   */
  createMiniChart(canvasId, data, type = 'line') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    const { width, height } = this.getCanvasSize(canvas);

    this.setCanvasSize(canvas, width, height);
    ctx.clearRect(0, 0, width, height);

    switch (type) {
      case 'line':
        this.renderMiniLine(ctx, data, width, height);
        break;
      case 'bar':
        this.renderMiniBar(ctx, data, width, height);
        break;
      case 'area':
        this.renderMiniArea(ctx, data, width, height);
        break;
    }

    return {
      canvas,
      update: (newData) => this.createMiniChart(canvasId, newData, type)
    };
  },

  /**
   * 渲染迷你线图
   */
  renderMiniLine(ctx, data, width, height) {
    if (!data || data.length < 2) return;

    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    ctx.beginPath();
    data.forEach((value, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
  },

  /**
   * 渲染迷你柱状图
   */
  renderMiniBar(ctx, data, width, height) {
    if (!data || data.length === 0) return;

    const max = Math.max(...data);
    const barWidth = width / data.length * 0.8;
    const spacing = width / data.length * 0.2;

    ctx.fillStyle = '#10b981';

    data.forEach((value, i) => {
      const barHeight = (value / max) * height;
      const x = i * (barWidth + spacing) + spacing / 2;
      const y = height - barHeight;

      ctx.fillRect(x, y, barWidth, barHeight);
    });
  },

  /**
   * 渲染迷你面积图
   */
  renderMiniArea(ctx, data, width, height) {
    if (!data || data.length < 2) return;

    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    // 创建渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#6366f140');
    gradient.addColorStop(1, '#6366f110');

    ctx.fillStyle = gradient;
    ctx.beginPath();

    data.forEach((value, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
  },

  /**
   * 获取画布尺寸
   */
  getCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    return {
      width: rect.width * dpr,
      height: rect.height * dpr
    };
  },

  /**
   * 设置画布尺寸
   */
  setCanvasSize(canvas, width, height) {
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
  },

  /**
   * 设置画布尺寸观察器
   */
  setupCanvasResizeObserver() {
    if (typeof ResizeObserver === 'undefined') return;

    const resizeObserver = new ResizeObserver(entries => {
      entries.forEach(entry => {
        const canvas = entry.target;
        const chartId = canvas.id;

        if (this.chartInstances.has(chartId)) {
          // 重新渲染图表
          setTimeout(() => {
            const chart = this.chartInstances.get(chartId);
            if (chart && chart.update) {
              chart.update();
            }
          }, 100);
        }
      });
    });

    // 观察所有画布元素
    document.querySelectorAll('canvas').forEach(canvas => {
      resizeObserver.observe(canvas);
    });
  },

  /**
   * 更新图表
   */
  updateChart(canvas, data, config) {
    this.renderTrendChart(canvas, data, config);
  },

  /**
   * 销毁图表
   */
  destroyChart(canvas) {
    const chartId = canvas.id;
    if (this.chartInstances.has(chartId)) {
      this.chartInstances.delete(chartId);
    }
  },

  /**
   * 销毁所有图表
   */
  destroyAll() {
    this.chartInstances.clear();
  }
};

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  ModernChartSystem.init();
});

// 导出到全局
window.ModernChartSystem = ModernChartSystem;