/**
 * 现代化动画系统 - 修复版本
 * @description: 无外部依赖的轻量级动画组件
 * Version: 1.1 - 修复CountUp依赖问题
 */

const ModernAnimations = {
  // 动画状态管理
  animations: new Map(),
  isReducedMotion: false,

  /**
   * 初始化动画系统
   */
  init() {
    console.log('初始化现代化动画系统 (修复版)...');

    // 检测用户偏好
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 监听偏好设置变化
    window.matchMedia('(prefers-reduced-motion: reduce)').addListener((e) => {
      this.isReducedMotion = e.matches;
    });
  },

  /**
   * 数字滚动动画（原生实现）
   */
  animateCounter(element, endValue, options = {}) {
    if (!element) {
      console.warn('animateCounter: 元素不存在');
      return;
    }

    // 减少动画的情况下直接设置值
    if (this.isReducedMotion) {
      const prefix = options.prefix || '';
      const suffix = options.suffix || '';
      element.textContent = prefix + endValue.toLocaleString() + suffix;
      return;
    }

    const duration = (options.duration || 2) * 1000; // 转换为毫秒
    const startValue = options.startVal || 0;
    const prefix = options.prefix || '';
    const suffix = options.suffix || '';

    let startTime = null;

    const animation = (currentTime) => {
      if (!startTime) startTime = currentTime;

      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // 使用缓动函数 (easeOutCubic)
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(startValue + (endValue - startValue) * easeOutCubic);

      // 格式化数字
      const formattedValue = currentValue.toLocaleString();
      element.textContent = prefix + formattedValue + suffix;

      if (progress < 1) {
        requestAnimationFrame(animation);
      }
    };

    // 检查元素是否在视口中
    if (this.isElementInViewport(element)) {
      requestAnimationFrame(animation);
    } else {
      // 使用Intersection Observer优化性能
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            requestAnimationFrame(animation);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });

      observer.observe(element);
    }
  },

  /**
   * 统计卡片动画
   */
  animateStatsCards() {
    const cards = document.querySelectorAll('.modern-stats-card');

    cards.forEach((card, index) => {
      if (this.isReducedMotion) {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
        return;
      }

      // 初始状态
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';

      // 延迟动画
      setTimeout(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 150);
    });
  },

  /**
   * 淡入动画
   */
  fadeIn(element, duration = 500) {
    if (!element || this.isReducedMotion) {
      if (element) {
        element.style.opacity = '1';
      }
      return;
    }

    element.style.opacity = '0';
    element.style.transition = `opacity ${duration}ms ease-in-out`;

    requestAnimationFrame(() => {
      element.style.opacity = '1';
    });
  },

  /**
   * 滑入动画
   */
  slideIn(element, direction = 'up', duration = 400) {
    if (!element || this.isReducedMotion) {
      if (element) {
        element.style.opacity = '1';
        element.style.transform = 'translate(0, 0)';
      }
      return;
    }

    const transforms = {
      up: 'translateY(30px)',
      down: 'translateY(-30px)',
      left: 'translateX(30px)',
      right: 'translateX(-30px)'
    };

    element.style.opacity = '0';
    element.style.transform = transforms[direction] || transforms.up;
    element.style.transition = `opacity ${duration}ms ease-out, transform ${duration}ms ease-out`;

    requestAnimationFrame(() => {
      element.style.opacity = '1';
      element.style.transform = 'translate(0, 0)';
    });
  },

  /**
   * 脉冲动画
   */
  pulse(element, duration = 1000) {
    if (!element || this.isReducedMotion) return;

    element.style.animation = `pulse ${duration}ms ease-in-out infinite`;
  },

  /**
   * 检查元素是否在视口中
   */
  isElementInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  },

  /**
   * 批量动画数字元素
   */
  animateNumbers() {
    const numberElements = document.querySelectorAll('[data-animate="counter"]');

    numberElements.forEach((element, index) => {
      const value = parseFloat(element.dataset.value || element.textContent.replace(/[^0-9.-]/g, ''));

      if (!isNaN(value) && value > 0) {
        const prefix = element.dataset.prefix || '';
        const suffix = element.dataset.suffix || '';

        setTimeout(() => {
          this.animateCounter(element, value, {
            prefix: prefix,
            suffix: suffix,
            duration: 1.5
          });
        }, index * 200);
      }
    });
  },

  /**
   * 清理所有动画
   */
  cleanup() {
    this.animations.clear();
  }
};

// CSS动画定义
const animationStyles = `
@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.animate-fade-in {
  animation: fadeInUp 0.6s ease-out;
}

.animate-slide-in {
  animation: slideInRight 0.4s ease-out;
}
`;

// 动态添加CSS样式
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  ModernAnimations.init();
});

// 导出到全局
window.ModernAnimations = ModernAnimations;
window.Animations = ModernAnimations; // 向后兼容