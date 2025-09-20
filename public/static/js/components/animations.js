/**
 * 动画组件管理器
 * @description: 统一管理所有动画效果和交互动画
 */

const Animations = {
  // 初始化状态
  initialized: false,
  counters: new Map(),
  particles: null,

  /**
   * 初始化动画系统
   */
  init() {
    if (this.initialized) return;

    console.log('初始化动画系统...');

    // 初始化AOS滚动动画
    this.initAOS();

    // 初始化粒子背景
    this.initParticles();

    // 初始化页面加载动画
    this.initPageAnimations();

    // 初始化页面切换动画
    this.initPageTransitions();

    // 初始化表格行动画
    this.initTableAnimations();

    // 初始化按钮波纹效果
    this.initButtonRipple();

    // 初始化卡片动画
    this.initCardAnimations();

    this.initialized = true;
  },

  /**
   * 初始化AOS滚动动画
   */
  initAOS() {
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 800,
        easing: 'ease-out-cubic',
        once: true,
        offset: 100,
        delay: 0,
        anchorPlacement: 'top-bottom'
      });

      console.log('AOS滚动动画已初始化');
    }
  },

  /**
   * 初始化粒子背景效果
   */
  initParticles() {
    if (typeof particlesJS !== 'undefined') {
      // 检查是否已有粒子容器
      let particleContainer = document.getElementById('particles-js');
      if (!particleContainer) {
        // 创建粒子容器
        particleContainer = document.createElement('div');
        particleContainer.id = 'particles-js';
        particleContainer.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -1;
          opacity: 0.5;
          pointer-events: none;
        `;
        document.body.appendChild(particleContainer);
      }

      // 配置粒子效果
      particlesJS('particles-js', {
        "particles": {
          "number": {
            "value": 80,
            "density": {
              "enable": true,
              "value_area": 800
            }
          },
          "color": {
            "value": "#667eea"
          },
          "shape": {
            "type": "circle",
            "stroke": {
              "width": 0,
              "color": "#000000"
            },
            "polygon": {
              "nb_sides": 5
            }
          },
          "opacity": {
            "value": 0.3,
            "random": false,
            "anim": {
              "enable": false,
              "speed": 1,
              "opacity_min": 0.1,
              "sync": false
            }
          },
          "size": {
            "value": 3,
            "random": true,
            "anim": {
              "enable": false,
              "speed": 40,
              "size_min": 0.1,
              "sync": false
            }
          },
          "line_linked": {
            "enable": true,
            "distance": 150,
            "color": "#667eea",
            "opacity": 0.2,
            "width": 1
          },
          "move": {
            "enable": true,
            "speed": 2,
            "direction": "none",
            "random": false,
            "straight": false,
            "out_mode": "out",
            "bounce": false,
            "attract": {
              "enable": false,
              "rotateX": 600,
              "rotateY": 1200
            }
          }
        },
        "interactivity": {
          "detect_on": "canvas",
          "events": {
            "onhover": {
              "enable": true,
              "mode": "repulse"
            },
            "onclick": {
              "enable": true,
              "mode": "push"
            },
            "resize": true
          },
          "modes": {
            "grab": {
              "distance": 400,
              "line_linked": {
                "opacity": 1
              }
            },
            "bubble": {
              "distance": 400,
              "size": 40,
              "duration": 2,
              "opacity": 8,
              "speed": 3
            },
            "repulse": {
              "distance": 200,
              "duration": 0.4
            },
            "push": {
              "particles_nb": 4
            },
            "remove": {
              "particles_nb": 2
            }
          }
        },
        "retina_detect": true
      });

      console.log('粒子背景效果已初始化');
    }
  },

  /**
   * 初始化页面加载动画
   */
  initPageAnimations() {
    // 页面加载淡入效果
    document.body.classList.add('fade-in');

    // 导航栏动画
    this.animateNavbar();

    // 添加页面切换动画
    this.initPageTransitions();
  },

  /**
   * 导航栏动画效果
   */
  animateNavbar() {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
      // 添加滚动时的动画效果
      let lastScrollTop = 0;
      window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > lastScrollTop && scrollTop > 100) {
          // 向下滚动时隐藏导航栏
          navbar.style.transform = 'translateY(-100%)';
        } else {
          // 向上滚动或在顶部时显示导航栏
          navbar.style.transform = 'translateY(0)';
        }

        lastScrollTop = scrollTop;
      });

      // 添加过渡效果
      navbar.style.transition = 'transform 0.3s ease-out';
    }
  },

  /**
   * 初始化页面切换动画
   */
  initPageTransitions() {
    // 监听页面内容变化
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          const target = mutation.target;
          if (target.classList.contains('content-section') && !target.classList.contains('d-none')) {
            // 页面切换时添加动画
            target.classList.add('slide-up');
            setTimeout(() => {
              target.classList.remove('slide-up');
            }, 500);
          }
        }
      });
    });

    // 观察所有内容区域
    document.querySelectorAll('.content-section').forEach(section => {
      observer.observe(section, { attributes: true, attributeFilter: ['class'] });
    });
  },

  /**
   * 数字滚动动画
   * @param {Element} element - 目标元素
   * @param {number} endValue - 结束值
   * @param {Object} options - 配置选项
   */
  animateCounter(element, endValue, options = {}) {
    if (typeof CountUp === 'undefined') return;

    const counterId = element.id || `counter-${Date.now()}`;

    // 避免重复初始化
    if (this.counters.has(counterId)) {
      this.counters.get(counterId).update(endValue);
      return;
    }

    const defaultOptions = {
      startVal: 0,
      duration: 2,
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

      // 使用Intersection Observer在元素可见时开始动画
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            countUp.start();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });

      observer.observe(element);
    } else {
      console.error('CountUp初始化失败:', countUp.error);
    }
  },

  /**
   * 统计卡片动画
   */
  animateStatsCards() {
    const statsCards = document.querySelectorAll('.stats-card, .card.bg-primary, .card.bg-success, .card.bg-warning, .card.bg-danger');

    statsCards.forEach((card, index) => {
      // 添加延迟动画
      setTimeout(() => {
        card.classList.add('scale-in');

        // 查找数字元素并添加计数动画
        const numberElement = card.querySelector('.h5, .stats-number, [id$="-orders"], [id$="-revenue"], [id$="-profit"]');
        if (numberElement) {
          const text = numberElement.textContent.replace(/[^\d.-]/g, '');
          const value = parseFloat(text);

          if (!isNaN(value)) {
            // 确定前缀和后缀
            const originalText = numberElement.textContent;
            const prefix = originalText.match(/^[^\d.-]*/)?.[0] || '';
            const suffix = originalText.match(/[^\d.-]*$/)?.[0] || '';

            this.animateCounter(numberElement, value, {
              prefix: prefix,
              suffix: suffix,
              duration: 2 + (index * 0.2)
            });
          }
        }
      }, index * 200);
    });
  },

  /**
   * 初始化表格动画
   */
  initTableAnimations() {
    // 监听表格内容变化
    const tables = document.querySelectorAll('table tbody');
    tables.forEach(tbody => {
      if (!tbody.dataset.animationObserver) {
        const observer = new MutationObserver(() => {
          this.animateTableRows(tbody);
        });

        observer.observe(tbody, {
          childList: true,
          subtree: true
        });

        tbody.dataset.animationObserver = 'true';
      }
    });

    // 初始化现有表格行
    this.animateTableRows();
  },

  /**
   * 表格行动画
   */
  animateTableRows(container = document) {
    const tableRows = container.querySelectorAll('tbody tr:not(.loading-row)');

    tableRows.forEach((row, index) => {
      if (row.dataset.animated) return;

      row.style.opacity = '0';
      row.style.transform = 'translateX(-20px)';
      row.style.transition = 'all 0.3s ease-out';

      setTimeout(() => {
        requestAnimationFrame(() => {
          row.style.opacity = '1';
          row.style.transform = 'translateX(0)';
          row.dataset.animated = 'true';
        });
      }, index * 50);
    });
  },

  /**
   * 按钮点击波纹效果
   */
  initButtonRipple() {
    document.addEventListener('click', (e) => {
      if (e.target.matches('.btn')) {
        const button = e.target;
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          left: ${x}px;
          top: ${y}px;
          background: rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          transform: scale(0);
          animation: ripple 0.6s ease-out;
          pointer-events: none;
        `;

        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);

        setTimeout(() => {
          ripple.remove();
        }, 600);
      }
    });

    // 添加波纹动画样式
    const style = document.createElement('style');
    style.textContent = `
      @keyframes ripple {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  },

  /**
   * 卡片悬停动画
   */
  initCardAnimations() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-8px) scale(1.02)';
        card.style.transition = 'all 0.3s ease-out';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
      });
    });
  },

  /**
   * 加载动画
   * @param {Element} container - 容器元素
   */
  showLoading(container) {
    const loadingHtml = `
      <div class="loading-container d-flex justify-content-center align-items-center" style="min-height: 200px;">
        <div class="loading-spinner"></div>
        <span class="ms-3 text-muted">加载中...</span>
      </div>
    `;
    container.innerHTML = loadingHtml;
  },

  /**
   * 骨架屏动画
   * @param {Element} container - 容器元素
   * @param {number} rows - 行数
   */
  showSkeleton(container, rows = 3) {
    let skeletonHtml = '<div class="skeleton-container">';
    for (let i = 0; i < rows; i++) {
      skeletonHtml += `
        <div class="mb-3">
          <div class="skeleton" style="height: 20px; width: 100%; margin-bottom: 10px;"></div>
          <div class="skeleton" style="height: 16px; width: 80%;"></div>
        </div>
      `;
    }
    skeletonHtml += '</div>';
    container.innerHTML = skeletonHtml;
  },

  /**
   * 刷新AOS动画
   */
  refreshAOS() {
    if (typeof AOS !== 'undefined') {
      AOS.refresh();
    }
  },

  /**
   * 页面进入动画
   */
  pageEnterAnimation() {
    const contentSections = document.querySelectorAll('.content-section:not(.d-none)');
    contentSections.forEach(section => {
      section.style.opacity = '0';
      section.style.transform = 'translateY(30px)';
      section.style.transition = 'all 0.5s ease-out';

      requestAnimationFrame(() => {
        section.style.opacity = '1';
        section.style.transform = 'translateY(0)';
      });
    });
  },

  /**
   * 数字滚动动画（批量）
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
            duration: 2 + (index * 0.2),
            prefix: element.textContent.match(/^[^0-9.-]*/)?.[0] || '',
            suffix: element.textContent.match(/[^0-9.-]*$/)?.[0] || ''
          });
        }, index * 200);
      }

      element.dataset.animated = 'true';
    });
  },

  /**
   * 添加视差滚动效果
   */
  initParallaxEffect() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');

    if (parallaxElements.length > 0) {
      window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;

        parallaxElements.forEach(element => {
          const speed = element.dataset.parallax || 0.5;
          const yPos = -(scrollY * speed);
          element.style.transform = `translateY(${yPos}px)`;
        });
      });
    }
  },

  /**
   * 创建浮动动画
   */
  createFloatingAnimation(element, options = {}) {
    const defaultOptions = {
      duration: 3000,
      distance: 20,
      direction: 'vertical'
    };

    const config = { ...defaultOptions, ...options };

    element.style.animation = `floating${config.direction} ${config.duration}ms ease-in-out infinite`;

    // 添加CSS动画
    if (!document.getElementById('floating-animations')) {
      const style = document.createElement('style');
      style.id = 'floating-animations';
      style.textContent = `
        @keyframes floatingvertical {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-${config.distance}px); }
        }
        @keyframes floatinghorizontal {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(${config.distance}px); }
        }
      `;
      document.head.appendChild(style);
    }
  },

  /**
   * 销毁动画系统
   */
  destroy() {
    // 清理计数器
    this.counters.clear();

    // 移除粒子效果
    const particleContainer = document.getElementById('particles-js');
    if (particleContainer) {
      particleContainer.remove();
    }

    this.initialized = false;
  }
};

// 页面加载完成后自动初始化
document.addEventListener('DOMContentLoaded', () => {
  Animations.init();
  Animations.initButtonRipple();
  Animations.initCardAnimations();
});

// 导出到全局
window.Animations = Animations;