/**
 * 主题管理器
 * @description: 管理深色/浅色主题切换的现代化主题系统
 */

const ThemeManager = {
  currentTheme: 'light',
  initialized: false,
  prefersDarkScheme: false,
  themeChangeListeners: [],

  /**
   * 初始化主题管理器
   */
  init() {
    if (this.initialized) return;

    console.log('初始化主题管理器...');

    // 检测系统偏好
    this.detectSystemPreference();

    // 从localStorage恢复用户设置
    this.loadUserPreference();

    // 应用初始主题
    this.applyTheme(this.currentTheme, false);

    // 绑定主题切换按钮事件
    this.bindThemeToggleEvents();

    // 监听系统主题变化
    this.listenToSystemChanges();

    // 初始化主题相关的UI组件
    this.initializeThemeUI();

    this.initialized = true;
    console.log(`主题管理器初始化完成，当前主题: ${this.currentTheme}`);
  },

  /**
   * 检测系统主题偏好
   */
  detectSystemPreference() {
    if (window.matchMedia) {
      this.prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
      console.log(`系统偏好主题: ${this.prefersDarkScheme ? 'dark' : 'light'}`);
    }
  },

  /**
   * 从localStorage加载用户偏好
   */
  loadUserPreference() {
    const savedTheme = localStorage.getItem('ui-theme');

    if (savedTheme && ['light', 'dark', 'auto'].includes(savedTheme)) {
      this.currentTheme = savedTheme;
    } else {
      // 如果没有保存的偏好，使用系统偏好
      this.currentTheme = this.prefersDarkScheme ? 'dark' : 'light';
    }
  },

  /**
   * 保存用户偏好到localStorage
   */
  saveUserPreference() {
    localStorage.setItem('ui-theme', this.currentTheme);
    localStorage.setItem('ui-theme-timestamp', Date.now().toString());
  },

  /**
   * 应用主题
   * @param {string} theme - 主题名称 ('light', 'dark', 'auto')
   * @param {boolean} animate - 是否播放切换动画
   */
  applyTheme(theme, animate = true) {
    if (!['light', 'dark', 'auto'].includes(theme)) {
      console.warn(`无效的主题: ${theme}`);
      return;
    }

    const oldTheme = this.currentTheme;
    this.currentTheme = theme;

    // 解析实际要应用的主题
    const actualTheme = theme === 'auto' ? (this.prefersDarkScheme ? 'dark' : 'light') : theme;

    // 添加切换动画类
    if (animate && oldTheme !== theme) {
      document.body.classList.add('theme-switching');
    }

    // 设置HTML data-theme属性
    document.documentElement.setAttribute('data-theme', actualTheme);

    // 管理CSS文件的启用/禁用
    this.manageCSSFiles(actualTheme);

    // 更新主题切换按钮
    this.updateThemeToggleButton();

    // 更新meta主题色彩
    this.updateMetaThemeColor(actualTheme);

    // 保存用户偏好
    this.saveUserPreference();

    // 通知监听器
    this.notifyThemeChange(oldTheme, theme, actualTheme);

    // 移除切换动画类
    if (animate && oldTheme !== theme) {
      setTimeout(() => {
        document.body.classList.remove('theme-switching');
      }, 300);
    }

    console.log(`主题已切换: ${oldTheme} -> ${theme} (实际: ${actualTheme})`);
  },

  /**
   * 管理CSS文件的启用和禁用
   */
  manageCSSFiles(actualTheme) {
    const lightCSS = document.getElementById('theme-light');
    const darkCSS = document.getElementById('theme-dark');

    if (lightCSS && darkCSS) {
      if (actualTheme === 'dark') {
        lightCSS.disabled = true;
        darkCSS.disabled = false;
      } else {
        lightCSS.disabled = false;
        darkCSS.disabled = true;
      }
    }
  },

  /**
   * 更新主题切换按钮
   */
  updateThemeToggleButton() {
    const toggleButtons = document.querySelectorAll('.btn-theme-toggle');
    const actualTheme = this.getActualTheme();

    toggleButtons.forEach(button => {
      const icon = button.querySelector('i');
      if (icon) {
        // 更新图标
        icon.className = actualTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }

      // 更新tooltip
      const tooltip = actualTheme === 'dark' ? '切换到浅色主题' : '切换到深色主题';
      button.setAttribute('data-tooltip', tooltip);
      button.setAttribute('title', tooltip);
    });
  },

  /**
   * 更新meta主题色彩
   */
  updateMetaThemeColor(actualTheme) {
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');

    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.name = 'theme-color';
      document.head.appendChild(metaThemeColor);
    }

    const colors = {
      light: '#667eea',
      dark: '#1e293b'
    };

    metaThemeColor.content = colors[actualTheme] || colors.light;
  },

  /**
   * 绑定主题切换按钮事件
   */
  bindThemeToggleEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-theme-toggle')) {
        e.preventDefault();
        this.toggleTheme();
      }
    });
  },

  /**
   * 切换主题
   */
  toggleTheme() {
    const nextTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.applyTheme(nextTheme);

    // 显示切换反馈
    this.showThemeChangeNotification(nextTheme);
  },

  /**
   * 显示主题切换通知
   */
  showThemeChangeNotification(theme) {
    const actualTheme = this.getActualTheme();
    const message = actualTheme === 'dark' ? '已切换到深色主题' : '已切换到浅色主题';

    if (typeof ModernUI !== 'undefined') {
      ModernUI.toastSuccess(message, 1500);
    }
  },

  /**
   * 监听系统主题变化
   */
  listenToSystemChanges() {
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      mediaQuery.addEventListener('change', (e) => {
        this.prefersDarkScheme = e.matches;
        console.log(`系统主题变化: ${e.matches ? 'dark' : 'light'}`);

        // 如果当前是auto模式，重新应用主题
        if (this.currentTheme === 'auto') {
          this.applyTheme('auto');
        }
      });
    }
  },

  /**
   * 初始化主题相关的UI组件
   */
  initializeThemeUI() {
    // 为图标添加主题切换动画类
    const themeIcons = document.querySelectorAll('.btn-theme-toggle i');
    themeIcons.forEach(icon => {
      icon.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    });

    // 为body添加主题切换动画样式
    if (!document.body.classList.contains('theme-transition-ready')) {
      document.body.classList.add('theme-transition-ready');

      // 添加CSS动画样式
      const style = document.createElement('style');
      style.textContent = `
        .theme-transition-ready {
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .theme-switching {
          pointer-events: none;
        }

        .theme-switching * {
          transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
        }

        .btn-theme-toggle i {
          transition: transform 0.3s ease, opacity 0.3s ease;
        }

        .btn-theme-toggle:hover i {
          transform: scale(1.1) rotate(15deg);
        }
      `;
      document.head.appendChild(style);
    }
  },

  /**
   * 获取实际应用的主题
   */
  getActualTheme() {
    return this.currentTheme === 'auto' ? (this.prefersDarkScheme ? 'dark' : 'light') : this.currentTheme;
  },

  /**
   * 添加主题变化监听器
   * @param {Function} callback - 回调函数
   */
  addThemeChangeListener(callback) {
    if (typeof callback === 'function') {
      this.themeChangeListeners.push(callback);
    }
  },

  /**
   * 移除主题变化监听器
   * @param {Function} callback - 回调函数
   */
  removeThemeChangeListener(callback) {
    const index = this.themeChangeListeners.indexOf(callback);
    if (index > -1) {
      this.themeChangeListeners.splice(index, 1);
    }
  },

  /**
   * 通知主题变化监听器
   */
  notifyThemeChange(oldTheme, newTheme, actualTheme) {
    this.themeChangeListeners.forEach(callback => {
      try {
        callback({
          oldTheme,
          newTheme,
          actualTheme,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('主题变化监听器执行错误:', error);
      }
    });
  },

  /**
   * 设置主题（公共API）
   * @param {string} theme - 主题名称
   */
  setTheme(theme) {
    this.applyTheme(theme);
  },

  /**
   * 获取当前主题
   */
  getCurrentTheme() {
    return this.currentTheme;
  },

  /**
   * 是否为深色主题
   */
  isDarkTheme() {
    return this.getActualTheme() === 'dark';
  },

  /**
   * 预加载主题资源
   */
  preloadThemeResources() {
    const themes = ['light', 'dark'];

    themes.forEach(theme => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = `/static/themes/${theme}/modern.css`;
      document.head.appendChild(link);
    });
  },

  /**
   * 重置主题设置
   */
  resetTheme() {
    localStorage.removeItem('ui-theme');
    localStorage.removeItem('ui-theme-timestamp');
    this.detectSystemPreference();
    this.currentTheme = this.prefersDarkScheme ? 'dark' : 'light';
    this.applyTheme(this.currentTheme);
  },

  /**
   * 销毁主题管理器
   */
  destroy() {
    this.themeChangeListeners = [];
    this.initialized = false;
  }
};

// 自动初始化
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
});

// 导出到全局
window.ThemeManager = ThemeManager;

// 兼容性：为ModernUI添加主题管理方法
if (window.ModernUI) {
  window.ModernUI.setTheme = ThemeManager.setTheme.bind(ThemeManager);
  window.ModernUI.toggleTheme = ThemeManager.toggleTheme.bind(ThemeManager);
  window.ModernUI.getCurrentTheme = ThemeManager.getCurrentTheme.bind(ThemeManager);
}