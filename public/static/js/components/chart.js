(function(window) {
  const ChartManager = {
    instances: {},

    render({ key, element, config, emptyElement }) {
      if (!element || typeof ApexCharts === 'undefined' || !config) return null;

      this.destroy(key);

      const hasData = Array.isArray(config.series) && config.series.length > 0
        && config.series.some(serie => Array.isArray(serie.data) && serie.data.length > 0);

      if (!hasData) {
        if (emptyElement) emptyElement.style.display = 'block';
        return null;
      }

      if (emptyElement) emptyElement.style.display = 'none';

      const instance = new ApexCharts(element, config);
      instance.render();

      if (key) {
        this.instances[key] = instance;
      }
      return instance;
    },

    destroy(key) {
      if (!key) return;
      const instance = this.instances[key];
      if (instance) {
        instance.destroy();
        delete this.instances[key];
      }
    },

    destroyAll() {
      Object.keys(this.instances).forEach((key) => this.destroy(key));
    },

    createLineConfig({
      labels = [],
      data = [],
      label = '',
      type = 'line',
      color,
      backgroundColor,
      tension = 0.3,
      currencyFormatter
    } = {}) {
      const borderColor = color || '#667eea';
      const fillColor = backgroundColor || 'rgba(102, 126, 234, 0.1)';
      const formatCurrency = typeof currencyFormatter === 'function' ? currencyFormatter : (val) => val;

      return {
        chart: {
          type: type === 'line' ? 'area' : 'bar',
          height: 350,
          toolbar: { show: false },
          fontFamily: 'Inter, Microsoft YaHei, sans-serif',
          animations: {
            enabled: true,
            easing: 'easeinout',
            speed: 800
          }
        },
        series: [{
          name: label,
          data: data
        }],
        xaxis: {
          categories: labels,
          labels: {
            style: {
              colors: '#64748b',
              fontSize: '12px'
            }
          }
        },
        yaxis: {
          labels: {
            style: {
              colors: '#64748b',
              fontSize: '12px'
            },
            formatter: formatCurrency
          }
        },
        colors: [borderColor],
        fill: {
          type: type === 'line' ? 'gradient' : 'solid',
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.4,
            opacityTo: 0.1,
            stops: [0, 90, 100]
          }
        },
        stroke: {
          curve: type === 'line' ? 'smooth' : 'straight',
          width: type === 'line' ? 3 : 0
        },
        grid: {
          borderColor: '#e2e8f0',
          strokeDashArray: 5
        },
        tooltip: {
          theme: 'light',
          style: {
            fontSize: '12px',
            fontFamily: 'Inter, Microsoft YaHei, sans-serif'
          },
          y: {
            formatter: formatCurrency
          }
        },
        legend: {
          show: false
        }
      };
    },

    createDoughnutConfig({ labels = [], data = [], colors, tooltipFormatter } = {}) {
      const palette = colors && colors.length ? colors : [
        '#667eea',
        '#10b981',
        '#f59e0b',
        '#ef4444',
        '#6366f1'
      ];

      return {
        chart: {
          type: 'donut',
          height: 300,
          fontFamily: 'Inter, Microsoft YaHei, sans-serif',
          animations: {
            enabled: true,
            easing: 'easeinout',
            speed: 800
          }
        },
        series: data,
        labels: labels,
        colors: palette,
        legend: {
          position: 'bottom',
          fontSize: '12px',
          fontFamily: 'Inter, Microsoft YaHei, sans-serif',
          labels: {
            colors: '#64748b'
          }
        },
        plotOptions: {
          pie: {
            donut: {
              size: '70%',
              labels: {
                show: true,
                name: {
                  show: true,
                  fontSize: '14px',
                  color: '#0f172a'
                },
                value: {
                  show: true,
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#0f172a',
                  formatter: function(val) {
                    if (typeof tooltipFormatter === 'function') {
                      return tooltipFormatter('', val);
                    }
                    return val;
                  }
                },
                total: {
                  show: true,
                  label: '总计',
                  fontSize: '12px',
                  color: '#64748b'
                }
              }
            }
          }
        },
        tooltip: {
          theme: 'light',
          style: {
            fontSize: '12px',
            fontFamily: 'Inter, Microsoft YaHei, sans-serif'
          },
          y: {
            formatter: function(val, { seriesIndex }) {
              const labelText = labels[seriesIndex] || '';
              if (typeof tooltipFormatter === 'function') {
                return tooltipFormatter(labelText, val);
              }
              return `${labelText}: ${val}`;
            }
          }
        },
        responsive: [{
          breakpoint: 480,
          options: {
            chart: {
              height: 250
            },
            legend: {
              position: 'bottom'
            }
          }
        }]
      };
    }
  };

  // 添加现代化图表主题
  const modernChartTheme = {
    palette: 'palette1',
    monochrome: {
      enabled: false,
      color: '#667eea',
      shadeTo: 'light',
      shadeIntensity: 0.65
    },
    chart: {
      fontFamily: 'Inter, Microsoft YaHei, sans-serif',
      foreColor: '#64748b'
    },
    grid: {
      borderColor: '#e2e8f0'
    },
    xaxis: {
      axisBorder: {
        color: '#e2e8f0'
      },
      axisTicks: {
        color: '#e2e8f0'
      }
    },
    yaxis: {
      axisBorder: {
        color: '#e2e8f0'
      },
      axisTicks: {
        color: '#e2e8f0'
      }
    }
  };

  // 为现有的Chart.js调用提供兼容层
  ChartManager.legacyRender = function({ key, canvas, config, emptyElement }) {
    if (!canvas || !config) return null;

    // 将Chart.js配置转换为ApexCharts配置
    const apexConfig = this.convertChartJsToApex(config);

    // 使用现代化的render方法
    return this.render({
      key,
      element: canvas,
      config: apexConfig,
      emptyElement
    });
  };

  // Chart.js到ApexCharts的配置转换器
  ChartManager.convertChartJsToApex = function(chartJsConfig) {
    const { type, data, options } = chartJsConfig;

    if (type === 'line' || type === 'bar') {
      const dataset = data.datasets[0];
      return this.createLineConfig({
        labels: data.labels,
        data: dataset.data,
        label: dataset.label,
        type: type,
        color: dataset.borderColor,
        backgroundColor: dataset.backgroundColor
      });
    } else if (type === 'doughnut') {
      const dataset = data.datasets[0];
      return this.createDoughnutConfig({
        labels: data.labels,
        data: dataset.data,
        colors: dataset.backgroundColor
      });
    }

    return null;
  };

  // 应用现代化主题
  ChartManager.applyTheme = function(config) {
    return {
      ...config,
      theme: modernChartTheme
    };
  };

  window.Components = window.Components || {};
  window.Components.Chart = ChartManager;
})(window);
