/**
 * 性能管理器
 * @description: 管理资源加载、性能监控和优化
 */

const PerformanceManager = {
  initialized: false,
  loadedLibraries: new Set(),
  loadingPromises: new Map(),
  performanceMetrics: {},

  /**
   * 初始化性能管理器
   */
  init() {
    if (this.initialized) return;

    console.log('初始化性能管理器...');

    // 监控性能指标
    this.monitorPerformance();

    // 优化资源加载
    this.optimizeResourceLoading();

    // 设置图片懒加载
    this.setupLazyLoading();

    // 优化CSS加载
    this.optimizeCSSLoading();

    this.initialized = true;
  },

  /**
   * 按需加载库文件
   */
  async loadLibrary(name, config) {
    if (this.loadedLibraries.has(name)) {
      return Promise.resolve();
    }

    if (this.loadingPromises.has(name)) {
      return this.loadingPromises.get(name);
    }

    const loadPromise = this._loadLibraryFiles(name, config);
    this.loadingPromises.set(name, loadPromise);

    try {
      await loadPromise;
      this.loadedLibraries.add(name);
      console.log(`库 ${name} 加载完成`);
    } catch (error) {
      console.error(`库 ${name} 加载失败:`, error);
      this.loadingPromises.delete(name);
      throw error;
    }

    return loadPromise;
  },

  /**
   * 加载库文件
   */
  async _loadLibraryFiles(name, config) {
    const promises = [];

    // 加载CSS文件
    if (config.css) {
      promises.push(...config.css.map(url => this._loadCSS(url)));
    }

    // 加载JS文件
    if (config.js) {
      promises.push(...config.js.map(url => this._loadScript(url)));
    }

    await Promise.all(promises);
  },

  /**
   * 加载CSS文件
   */
  _loadCSS(url) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`link[href="${url}"]`);
      if (existing) {
        resolve();
        return;
      }

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.onload = resolve;
      link.onerror = reject;

      // 添加到head的末尾
      document.head.appendChild(link);
    });
  },

  /**
   * 加载JS文件
   */
  _loadScript(url) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${url}"]`);
      if (existing) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;

      document.head.appendChild(script);
    });
  },

  /**
   * 监控性能指标
   */
  monitorPerformance() {
    // 监控首次内容绘制
    this._observePerformanceMetrics();

    // 监控资源加载时间
    this._monitorResourceTiming();

    // 监控长任务
    this._monitorLongTasks();
  },

  /**
   * 观察性能指标
   */
  _observePerformanceMetrics() {
    // 使用PerformanceObserver监控关键指标
    if ('PerformanceObserver' in window) {
      // 监控LCP (Largest Contentful Paint)
      const lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.performanceMetrics.lcp = lastEntry.startTime;
        console.log('LCP:', this.performanceMetrics.lcp);
      });

      try {
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        console.warn('LCP监控不支持');
      }

      // 监控FID (First Input Delay)
      const fidObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        entries.forEach(entry => {
          this.performanceMetrics.fid = entry.processingStart - entry.startTime;
          console.log('FID:', this.performanceMetrics.fid);
        });
      });

      try {
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (e) {
        console.warn('FID监控不支持');
      }
    }

    // 页面加载完成后记录时间
    window.addEventListener('load', () => {
      this.performanceMetrics.loadTime = performance.now();
      console.log('页面加载时间:', this.performanceMetrics.loadTime);
    });
  },

  /**
   * 监控资源加载时间
   */
  _monitorResourceTiming() {
    window.addEventListener('load', () => {
      const resources = performance.getEntriesByType('resource');
      const slowResources = resources.filter(resource => resource.duration > 1000);

      if (slowResources.length > 0) {
        console.warn('慢速资源:', slowResources);
      }

      this.performanceMetrics.totalResources = resources.length;
      this.performanceMetrics.slowResources = slowResources.length;
    });
  },

  /**
   * 监控长任务
   */
  _monitorLongTasks() {
    if ('PerformanceObserver' in window) {
      const longTaskObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        entries.forEach(entry => {
          if (entry.duration > 50) {
            console.warn('长任务检测:', entry.duration, 'ms');
          }
        });
      });

      try {
        longTaskObserver.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        console.warn('长任务监控不支持');
      }
    }
  },

  /**
   * 优化资源加载
   */
  optimizeResourceLoading() {
    // 预加载关键资源
    this._preloadCriticalResources();

    // 延迟加载非关键资源
    this._deferNonCriticalResources();
  },

  /**
   * 预加载关键资源
   */
  _preloadCriticalResources() {
    const criticalResources = [
      '/static/themes/light/modern.css',
      '/static/js/components/theme-manager.js'
    ];

    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = resource.endsWith('.css') ? 'style' : 'script';
      link.href = resource;
      document.head.appendChild(link);
    });
  },

  /**
   * 延迟加载非关键资源
   */
  _deferNonCriticalResources() {
    // 将非关键脚本标记为defer
    const scripts = document.querySelectorAll('script[src*="particles"], script[src*="countup"], script[src*="tippy"]');
    scripts.forEach(script => {
      script.defer = true;
    });
  },

  /**
   * 设置图片懒加载
   */
  setupLazyLoading() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              observer.unobserve(img);
            }
          }
        });
      });

      // 观察所有有data-src属性的图片
      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  },

  /**
   * 优化CSS加载
   */
  optimizeCSSLoading() {
    // 内联关键CSS
    this._inlineCriticalCSS();

    // 异步加载非关键CSS
    this._asyncLoadNonCriticalCSS();
  },

  /**
   * 内联关键CSS
   */
  _inlineCriticalCSS() {
    const criticalCSS = `
      body {
        margin: 0;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        line-height: 1.6;
      }
      .navbar {
        background-color: #fff;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }
      .page-loaded {
        opacity: 1;
        transition: opacity 0.3s ease-in-out;
      }
    `;

    const style = document.createElement('style');
    style.textContent = criticalCSS;
    document.head.appendChild(style);
  },

  /**
   * 异步加载非关键CSS
   */
  _asyncLoadNonCriticalCSS() {
    const nonCriticalCSS = document.querySelectorAll('link[rel="stylesheet"]:not([data-critical])');

    nonCriticalCSS.forEach(link => {
      // 将link改为preload，然后异步转换为stylesheet
      link.rel = 'preload';
      link.as = 'style';
      link.onload = function() {
        this.rel = 'stylesheet';
      };
    });
  },

  /**
   * 库配置定义
   */
  getLibraryConfig() {
    return {
      aos: {
        js: ['/static/libs/animations/aos-2.3.4.min.js'],
        css: ['/static/libs/animations/aos-2.3.4.min.css']
      },
      countup: {
        js: ['/static/libs/animations/countup-2.8.0.min.js']
      },
      sweetalert: {
        js: ['/static/libs/modern-ui/sweetalert2-11.10.1.all.min.js'],
        css: ['/static/libs/modern-ui/sweetalert2.min.css']
      },
      apexcharts: {
        js: ['/static/libs/charts/apexcharts-3.44.0.min.js']
      },
      tippy: {
        js: ['/static/libs/modern-ui/popper.min.js', '/static/libs/modern-ui/tippy-bundle.umd.js'],
        css: ['/static/libs/modern-ui/tippy.css']
      }
    };
  },

  /**
   * 按需加载特定功能的库
   */
  async loadFeatureLibraries(features) {
    const config = this.getLibraryConfig();
    const promises = [];

    features.forEach(feature => {
      if (config[feature]) {
        promises.push(this.loadLibrary(feature, config[feature]));
      }
    });

    await Promise.all(promises);
  },

  /**
   * 获取性能报告
   */
  getPerformanceReport() {
    return {
      ...this.performanceMetrics,
      loadedLibraries: Array.from(this.loadedLibraries),
      timestamp: Date.now()
    };
  },

  /**
   * 清理和优化
   */
  cleanup() {
    // 清理未使用的事件监听器
    const unusedElements = document.querySelectorAll('[data-cleanup]');
    unusedElements.forEach(element => {
      element.removeEventListener('click', () => {});
    });

    // 清理动画
    const animatedElements = document.querySelectorAll('[data-animated]');
    animatedElements.forEach(element => {
      element.style.animation = 'none';
    });
  },

  /**
   * 销毁性能管理器
   */
  destroy() {
    this.cleanup();
    this.loadedLibraries.clear();
    this.loadingPromises.clear();
    this.performanceMetrics = {};
    this.initialized = false;
  }
};

// 导出到全局
window.PerformanceManager = PerformanceManager;
