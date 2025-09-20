/**
 * 财务管理模块（S7：统计与图表）
 */
(function(window, document) {
  const Finance = {
    initialized: false,
    state: {
      range: 'monthly',
      charts: {
        revenue: null,
        expense: null,
        status: null
      }
    },

    init() {
      if (this.initialized) {
        this.loadAll();
        return;
      }

      this.cacheElements();
      this.bindEvents();
      this.initialized = true;
      this.loadAll();
      console.log('[Finance] module initialized');
    },

    cacheElements() {
      this.rangeButtons = document.querySelectorAll('#finance-range-group [data-range]');
      this.totalRevenue = document.getElementById('finance-total-revenue');
      this.totalExpense = document.getElementById('finance-total-expense');
      this.totalProfit = document.getElementById('finance-total-profit');
      this.profitRate = document.getElementById('finance-profit-rate');

      this.revenueCanvas = document.getElementById('finance-revenue-chart');
      this.revenueCaption = document.getElementById('finance-revenue-caption');
      this.revenueEmpty = document.getElementById('finance-revenue-empty');

      this.expenseCanvas = document.getElementById('finance-expense-chart');
      this.expenseCaption = document.getElementById('finance-expense-caption');
      this.expenseEmpty = document.getElementById('finance-expense-empty');

      this.statusCanvas = document.getElementById('finance-status-chart');
      this.statusEmpty = document.getElementById('finance-status-empty');
    },

    bindEvents() {
      this.rangeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const range = btn.getAttribute('data-range');
          if (range === this.state.range) return;
          this.rangeButtons.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.state.range = range;
          this.loadFinanceStats();
        });
      });
    },

    async loadAll() {
      await Promise.all([this.loadOverview(), this.loadFinanceStats()]);
    },

    async loadOverview() {
      try {
        const response = await API.get('/statistics/overview');
        const data = response?.data || {};
        this.renderOverview(data);
      } catch (error) {
        console.error('[Finance] load overview failed', error);
      }
    },

    async loadFinanceStats() {
      const range = this.state.range;
      try {
        const response = await API.get('/statistics/finance', { type: range });
        const data = response?.data || {};
        this.renderFinance(data, range);
      } catch (error) {
        console.error('[Finance] load finance failed', error);
        this.renderFinance({ trends: { revenue: [], expenses: [] }, ordersByStatus: [] }, range);
      }
    },

    renderOverview(data) {
      const revenue = data.revenue?.amount || 0;
      const expense = data.expenses?.amount || 0;
      const profit = data.profit?.amount || (revenue - expense);
      const profitRate = data.profit?.rate || (revenue ? ((profit / revenue) * 100).toFixed(2) : 0);

      if (this.totalRevenue) this.totalRevenue.textContent = Utils.formatCurrency(revenue);
      if (this.totalExpense) this.totalExpense.textContent = Utils.formatCurrency(expense);
      if (this.totalProfit) this.totalProfit.textContent = Utils.formatCurrency(profit);
      if (this.profitRate) this.profitRate.textContent = `${profitRate}%`;
    },

    renderFinance(data, range) {
      const revenueTrend = data.trends?.revenue || [];
      const expenseTrend = data.trends?.expenses || [];
      const ordersStatus = data.ordersByStatus || [];

      const rangeText = {
        daily: '每日统计',
        monthly: '近月统计',
        yearly: '年度统计'
      }[range] || '统计数据';

      if (this.revenueCaption) this.revenueCaption.textContent = rangeText;
      if (this.expenseCaption) this.expenseCaption.textContent = rangeText;

      this.renderLineChart('revenue', this.revenueCanvas, this.revenueEmpty, revenueTrend, '收入');
      this.renderLineChart('expense', this.expenseCanvas, this.expenseEmpty, expenseTrend, '支出', 'bar');
      this.renderStatusChart(ordersStatus);
    },

    renderLineChart(key, canvas, emptyElement, trend = [], label = '金额', type = 'line') {
      if (!canvas) return;

      const labels = trend.map((item) => item.period);
      const values = trend.map((item) => parseFloat(item.amount || item.total || 0));
      const chartComponent = window.Components?.Chart;

      if (chartComponent) {
        const config = chartComponent.createLineConfig({
          labels,
          data: values,
          label,
          type,
          currencyFormatter: Utils.formatCurrency
        });

        this.state.charts[key] = chartComponent.render({
          key: `finance-${key}`,
          canvas,
          config,
          emptyElement
        });
        return;
      }

      if (this.state.charts[key]) {
        this.state.charts[key].destroy();
        this.state.charts[key] = null;
      }

      if (!values.length) {
        if (emptyElement) emptyElement.style.display = 'block';
        return;
      }

      if (emptyElement) emptyElement.style.display = 'none';

      const fallbackConfig = {
        type,
        data: {
          labels,
          datasets: [{
            label,
            data: values,
            fill: false,
            backgroundColor: type === 'line' ? 'rgba(13, 110, 253, 0.2)' : 'rgba(54, 162, 235, 0.6)',
            borderColor: type === 'line' ? 'rgba(13, 110, 253, 1)' : 'rgba(54, 162, 235, 1)',
            borderWidth: 2,
            tension: 0.3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label(context) {
                  const value = context.parsed?.y ?? context.parsed;
                  return `${label}: ${Utils.formatCurrency(value)}`;
                }
              }
            }
          },
          scales: {
            y: {
              ticks: {
                callback(value) {
                  return Utils.formatCurrency(value);
                }
              }
            }
          }
        }
      };

      if (typeof Chart !== 'undefined') {
        this.state.charts[key] = new Chart(canvas.getContext('2d'), fallbackConfig);
      }
    },

    renderStatusChart(statusData = []) {
      if (!this.statusCanvas) return;

      const labels = statusData.map((item) => Utils.getStatusText(item.status));
      const values = statusData.map((item) => parseFloat(item.amount || item.total || 0));
      const chartComponent = window.Components?.Chart;

      if (chartComponent) {
        const config = chartComponent.createDoughnutConfig({
          labels,
          data: values,
          tooltipFormatter: (labelText, value) => `${labelText}: ${Utils.formatCurrency(value)}`
        });

        this.state.charts.status = chartComponent.render({
          key: 'finance-status',
          canvas: this.statusCanvas,
          config,
          emptyElement: this.statusEmpty
        });
        return;
      }

      if (this.state.charts.status) {
        this.state.charts.status.destroy();
        this.state.charts.status = null;
      }

      if (!values.length) {
        if (this.statusEmpty) this.statusEmpty.style.display = 'block';
        return;
      }

      if (this.statusEmpty) this.statusEmpty.style.display = 'none';

      if (typeof Chart !== 'undefined') {
        this.state.charts.status = new Chart(this.statusCanvas.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels,
            datasets: [{
              data: values,
              backgroundColor: [
                'rgba(54, 162, 235, 0.7)',
                'rgba(75, 192, 192, 0.7)',
                'rgba(255, 205, 86, 0.7)',
                'rgba(255, 99, 132, 0.7)',
                'rgba(153, 102, 255, 0.7)',
                'rgba(201, 203, 207, 0.7)'
              ]
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom' },
              tooltip: {
                callbacks: {
                  label(context) {
                    const value = context.parsed;
                    return `${context.label}: ${Utils.formatCurrency(value)}`;
                  }
                }
              }
            }
          }
        });
      }
    }
  };

  window.Finance = Finance;
})(window, document);
