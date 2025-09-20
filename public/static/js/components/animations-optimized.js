/**
 * 性能优化版动画组件管理器
 * @description: 轻量化动画系统，移除性能消耗较大的粒子效果和复杂动画
 */

const OptimizedAnimations = {
  // 初始化状态
  initialized: false,
  counters: new Map(),
  animationFrameId: null,
  isReducedMotion: false,

  /**
   * 初始化动画系统
   */
  init() {
    if (this.initialized) return;

    console.log('初始化优化动画系统...');

    // 检测用户偏好的动画设置
    this.detectMotionPreference();

    // 如果用户偏好减少动画，则跳过复杂动画
    if (this.isReducedMotion) {
      console.log('检测到减少动画偏好，启用简化模式');
      this.initBasicAnimations();
    } else {
      // 只初始化必要的动画
      this.initAOS();
      this.initPageAnimations();
      this.initTableAnimations();
      this.initBasicAnimations();
    }

    this.initialized = true;
  },

  /**
   * 检测动画偏好
   */
  detectMotionPreference() {
    this.isReducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  /**
   * 初始化AOS滚动动画（简化版）
   */
  initAOS() {
    if (typeof AOS !== 'undefined' && !this.isReducedMotion) {
      AOS.init({
        duration: 600,
        easing: 'ease-out-cubic',
        once: true,
        offset: 120,
        delay: 0,
        disable: 'mobile' // 在移动设备上禁用以提升性能
      });

      console.log('AOS滚动动画已初始化（优化版）');
    }
  },

  /**
   * 基础动画初始化
   */
  initBasicAnimations() {
    // 简化的按钮交互
    this.initButtonEffects();

    // 简化的卡片悬停效果
    this.initCardEffects();

    // 页面加载动画
    this.initPageLoadAnimation();
  },

  /**
   * 初始化页面加载动画（简化版）
   */
  initPageAnimations() {
    // 简单的页面淡入效果
    document.body.classList.add('page-loaded');

    // 简化的导航栏效果
    this.optimizeNavbar();
  },

  /**
   * 优化的导航栏效果
   */
  optimizeNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    let ticking = false;
    let lastScrollTop = 0;

    const updateNavbar = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

      if (Math.abs(scrollTop - lastScrollTop) > 5) { // 减少更新频率
        if (scrollTop > lastScrollTop && scrollTop > 100) {
          navbar.style.transform = 'translateY(-100%)';
        } else {
          navbar.style.transform = 'translateY(0)';
        }
        lastScrollTop = scrollTop;
      }

      ticking = false;
    };

    const requestNavbarUpdate = () => {
      if (!ticking) {
        requestAnimationFrame(updateNavbar);
        ticking = true;
      }
    };

    // 节流滚动事件
    window.addEventListener('scroll', requestNavbarUpdate, { passive: true });
    navbar.style.transition = 'transform 0.3s ease-out';
  },

  /**
   * 数字滚动动画（优化版）
   */
  animateCounter(element, endValue, options = {}) {
    if (typeof CountUp === 'undefined' || this.isReducedMotion) {
      element.textContent = endValue;
      return;
    }

    const counterId = element.id || `counter-${Date.now()}`;

    // 避免重复初始化
    if (this.counters.has(counterId)) {
      this.counters.get(counterId).update(endValue);
      return;
    }

    const defaultOptions = {
      startVal: 0,
      duration: 1.5, // 减少动画时间
      separator: ',',
      decimal: '.',
      prefix: '',
      suffix: '',
      useEasing: true,
      useGrouping: true,
      ...options
    };

    const countUp = new CountUp(element, endValue, defaultOptions);

    if (!countUp.error) {
      this.counters.set(counterId, countUp);

      // 使用简化的可见性检测
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            countUp.start();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5, rootMargin: '0px 0px -100px 0px' });

      observer.observe(element);
    }
  },

  /**
   * 统计卡片动画（简化版）
   */
  animateStatsCards() {
    const statsCards = document.querySelectorAll('.stats-card, .card.bg-primary, .card.bg-success, .card.bg-warning, .card.bg-danger');

    statsCards.forEach((card, index) => {
      // 简化的动画
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'scale(1)';

        // 查找数字元素
        const numberElement = card.querySelector('.h5, .stats-number, [id$="-orders"], [id$="-revenue"], [id$="-profit"]');
        if (numberElement) {
          const text = numberElement.textContent.replace(/[^\d.-]/g, '');
          const value = parseFloat(text);

          if (!isNaN(value) && value > 0) {
            const originalText = numberElement.textContent;
            const prefix = originalText.match(/^[^\d.-]*/)?.[0] || '';
            const suffix = originalText.match(/[^\d.-]*$/)?.[0] || '';

            this.animateCounter(numberElement, value, {
              prefix: prefix,
              suffix: suffix,
              duration: 1.2
            });
          }
        }
      }, index * 100); // 减少延迟时间
    });
  },

  /**
   * 简化的表格动画
   */
  initTableAnimations() {
    // 移除复杂的MutationObserver，使用简单的动画
    this.animateExistingTableRows();
  },

  /**
   * 现有表格行动画（简化版）
   */
  animateExistingTableRows() {
    const tableRows = document.querySelectorAll('tbody tr:not(.loading-row)');

    tableRows.forEach((row, index) => {
      if (row.dataset.animated) return;

      if (!this.isReducedMotion) {
        row.style.opacity = '0';
        row.style.transform = 'translateX(-10px)';
        row.style.transition = 'all 0.2s ease-out';

        setTimeout(() => {
          row.style.opacity = '1';
          row.style.transform = 'translateX(0)';
          row.dataset.animated = 'true';
        }, index * 30);
      } else {
        row.dataset.animated = 'true';
      }
    });
  },

  /**
   * 简化的按钮效果
   */
  initButtonEffects() {
    if (this.isReducedMotion) return;

    // 使用CSS而不是JavaScript创建波纹效果
    const style = document.createElement('style');
    style.textContent = `
      .btn:active {
        transform: scale(0.98);
        transition: transform 0.1s ease;
      }
      .btn:not(:active) {
        transition: transform 0.2s ease;
      }
    `;
    document.head.appendChild(style);
  },

  /**
   * 简化的卡片悬停效果
   */
  initCardEffects() {
    if (this.isReducedMotion) return;

    const style = document.createElement('style');
    style.textContent = `
      .card {
        transition: transform 0.2s ease-out, box-shadow 0.2s ease-out;
      }
      .card:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      }
    `;
    document.head.appendChild(style);
  },

  /**
   * 页面加载动画
   */
  initPageLoadAnimation() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease-in-out';

    requestAnimationFrame(() => {
      document.body.style.opacity = '1';
    });
  },

  /**
   * 轻量级加载动画
   */
  showLoading(container) {
    const loadingHtml = `
      <div class="text-center p-4">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">加载中...</span>
        </div>
        <div class="mt-2 text-muted">加载中...</div>
      </div>
    `;
    container.innerHTML = loadingHtml;
  },

  /**
   * 简化的骨架屏
   */
  showSkeleton(container, rows = 3) {
    let skeletonHtml = '<div class="skeleton-container">';
    for (let i = 0; i < rows; i++) {
      skeletonHtml += `
        <div class="mb-3">
          <div class="bg-light rounded" style="height: 20px; width: 100%; margin-bottom: 10px; animation: skeleton-pulse 1.5s ease-in-out infinite;"></div>
          <div class="bg-light rounded" style="height: 16px; width: 80%; animation: skeleton-pulse 1.5s ease-in-out infinite;"></div>
        </div>
      `;
    }
    skeletonHtml += '</div>';
    container.innerHTML = skeletonHtml;

    // 添加骨架屏动画
    if (!document.getElementById('skeleton-styles')) {
      const style = document.createElement('style');
      style.id = 'skeleton-styles';
      style.textContent = `
        @keyframes skeleton-pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }
  },

  /**
   * 页面进入动画（简化版）
   */
  pageEnterAnimation() {
    if (this.isReducedMotion) return;

    const contentSections = document.querySelectorAll('.content-section:not(.d-none)');
    contentSections.forEach(section => {
      section.style.opacity = '0';
      section.style.transform = 'translateY(20px)';
      section.style.transition = 'all 0.3s ease-out';

      requestAnimationFrame(() => {
        section.style.opacity = '1';
        section.style.transform = 'translateY(0)';
      });
    });
  },

  /**
   * 批量数字动画（优化版）
   */
  animateNumbers(selector = '.stats-number, .h5[id*="total"], .h5[id*="profit"]') {
    const elements = document.querySelectorAll(selector);
    elements.forEach((element, index) => {
      if (element.dataset.animated) return;

      const text = element.textContent.replace(/[^0-9.-]/g, '');
      const value = parseFloat(text) || 0;

      if (value > 0) {
        setTimeout(() => {
          this.animateCounter(element, value, {
            duration: 1.2,
            prefix: element.textContent.match(/^[^0-9.-]*/)?.[0] || '',
            suffix: element.textContent.match(/[^0-9.-]*$/)?.[0] || ''
          });
        }, index * 100);
      }

      element.dataset.animated = 'true';
    });
  },

  /**
   * 刷新AOS动画
   */
  refreshAOS() {
    if (typeof AOS !== 'undefined' && !this.isReducedMotion) {
      AOS.refresh();
    }
  },

  /**
   * 销毁动画系统
   */
  destroy() {
    // 清理计数器
    this.counters.clear();

    // 取消动画帧
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    this.initialized = false;
  }
};

// 页面加载完成后自动初始化
document.addEventListener('DOMContentLoaded', () => {
  OptimizedAnimations.init();
});

// 导出到全局
window.OptimizedAnimations = OptimizedAnimations;