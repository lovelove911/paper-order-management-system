/**
 * 轻量级图表组件
 * @description: 使用原生Canvas API创建简单图表，替代heavy chart libraries
 */

const OptimizedChart = {
  defaultColors: ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'],

  /**
   * 创建简单的柱状图
   */
  createBarChart(canvas, data) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // 找到最大值
    const maxValue = Math.max(...data.datasets[0].data);
    const scale = chartHeight / maxValue;

    // 绘制背景网格
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = margin.top + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + chartWidth, y);
      ctx.stroke();
    }

    // 绘制柱状图
    const barWidth = chartWidth / data.labels.length * 0.8;
    const barSpacing = chartWidth / data.labels.length * 0.2;

    data.datasets[0].data.forEach((value, index) => {
      const x = margin.left + index * (barWidth + barSpacing) + barSpacing / 2;
      const barHeight = value * scale;
      const y = margin.top + chartHeight - barHeight;

      // 创建渐变
      const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
      gradient.addColorStop(0, this.defaultColors[index % this.defaultColors.length]);
      gradient.addColorStop(1, this.defaultColors[index % this.defaultColors.length] + '80');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth, barHeight);

      // 绘制数值标签
      ctx.fillStyle = '#333';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(value, x + barWidth / 2, y - 5);

      // 绘制底部标签
      ctx.fillText(data.labels[index], x + barWidth / 2, height - 10);
    });
  },

  /**
   * 创建简单的线型图
   */
  createLineChart(canvas, data) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const maxValue = Math.max(...data.datasets[0].data);
    const scale = chartHeight / maxValue;

    // 绘制背景网格
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = margin.top + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + chartWidth, y);
      ctx.stroke();
    }

    // 绘制折线
    const pointSpacing = chartWidth / (data.labels.length - 1);

    ctx.strokeStyle = this.defaultColors[0];
    ctx.lineWidth = 3;
    ctx.beginPath();

    data.datasets[0].data.forEach((value, index) => {
      const x = margin.left + index * pointSpacing;
      const y = margin.top + chartHeight - (value * scale);

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // 绘制数据点
    data.datasets[0].data.forEach((value, index) => {
      const x = margin.left + index * pointSpacing;
      const y = margin.top + chartHeight - (value * scale);

      ctx.fillStyle = this.defaultColors[0];
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();

      // 绘制数值标签
      ctx.fillStyle = '#333';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(value, x, y - 8);

      // 绘制底部标签
      ctx.fillText(data.labels[index], x, height - 10);
    });
  },

  /**
   * 创建简单的饼图
   */
  createPieChart(canvas, data) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;

    const total = data.datasets[0].data.reduce((sum, value) => sum + value, 0);
    let currentAngle = -Math.PI / 2;

    // 绘制饼图片段
    data.datasets[0].data.forEach((value, index) => {
      const sliceAngle = (value / total) * 2 * Math.PI;

      ctx.fillStyle = this.defaultColors[index % this.defaultColors.length];
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fill();

      // 绘制标签
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
      const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round((value / total) * 100)}%`, labelX, labelY);

      currentAngle += sliceAngle;
    });

    // 绘制图例
    const legendY = height - 60;
    data.labels.forEach((label, index) => {
      const legendX = 20 + index * 80;

      // 颜色块
      ctx.fillStyle = this.defaultColors[index % this.defaultColors.length];
      ctx.fillRect(legendX, legendY, 12, 12);

      // 标签
      ctx.fillStyle = '#333';
      ctx.font = '11px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(label, legendX + 16, legendY + 9);
    });
  },

  /**
   * 创建环形图
   */
  createDoughnutChart(canvas, data) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = Math.min(width, height) / 2 - 40;
    const innerRadius = outerRadius * 0.5;

    const total = data.datasets[0].data.reduce((sum, value) => sum + value, 0);
    let currentAngle = -Math.PI / 2;

    // 绘制环形片段
    data.datasets[0].data.forEach((value, index) => {
      const sliceAngle = (value / total) * 2 * Math.PI;

      ctx.fillStyle = this.defaultColors[index % this.defaultColors.length];
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, currentAngle, currentAngle + sliceAngle);
      ctx.arc(centerX, centerY, innerRadius, currentAngle + sliceAngle, currentAngle, true);
      ctx.closePath();
      ctx.fill();

      currentAngle += sliceAngle;
    });

    // 中心文字
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('总计', centerX, centerY - 10);
    ctx.font = 'bold 20px Arial';
    ctx.fillText(total, centerX, centerY + 15);
  },

  /**
   * 快速创建图表
   */
  create(canvasId, type, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      console.error(`Canvas element with id "${canvasId}" not found`);
      return;
    }

    // 设置画布尺寸
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2; // 高分辨率
    canvas.height = rect.height * 2;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2); // 缩放到正常大小

    // 设置画布尺寸为CSS尺寸
    canvas.width = rect.width;
    canvas.height = rect.height;

    switch (type) {
      case 'bar':
        this.createBarChart(canvas, data);
        break;
      case 'line':
        this.createLineChart(canvas, data);
        break;
      case 'pie':
        this.createPieChart(canvas, data);
        break;
      case 'doughnut':
        this.createDoughnutChart(canvas, data);
        break;
      default:
        console.error(`Chart type "${type}" not supported`);
    }
  },

  /**
   * 添加动画效果
   */
  animateChart(canvasId, type, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    let progress = 0;
    const duration = options.duration || 1000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      progress = Math.min(elapsed / duration, 1);

      // 创建动画数据
      const animatedData = {
        ...data,
        datasets: data.datasets.map(dataset => ({
          ...dataset,
          data: dataset.data.map(value => value * progress)
        }))
      };

      this.create(canvasId, type, animatedData, options);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }
};

// 导出到全局
window.OptimizedChart = OptimizedChart;

// 兼容性：创建Chart.js接口
if (!window.Chart) {
  window.Chart = function(ctx, config) {
    const canvasId = ctx.canvas ? ctx.canvas.id : ctx;

    return {
      update: () => {
        OptimizedChart.create(canvasId, config.type, config.data, config.options);
      },
      destroy: () => {
        const canvas = document.getElementById(canvasId);
        if (canvas) {
          const context = canvas.getContext('2d');
          context.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    };
  };

  // 添加Chart.js常用静态方法
  window.Chart.register = () => {};
  window.Chart.defaults = {};
}