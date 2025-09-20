/**
 * 现代化事件处理系统
 * Version: 2.0 - Navigation Bar Refactoring
 */

// 现代化通知系统
const ModernNotificationSystem = {
  notifications: [],
  container: null,

  /**
   * 初始化通知系统
   */
  init() {
    this.createContainer();
    this.bindEvents();
  },

  /**
   * 创建通知容器
   */
  createContainer() {
    if (this.container) return;

    this.container = document.createElement('div');
    this.container.id = 'modern-notification-container';
    this.container.className = 'modern-notification-container';
    this.container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      max-width: 400px;
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
  },

  /**
   * 显示通知
   */
  show(options = {}) {
    const {
      title = '通知',
      message = '',
      type = 'info',
      duration = 4000,
      actions = []
    } = options;

    const notification = this.createNotification({
      title,
      message,
      type,
      duration,
      actions
    });

    this.notifications.push(notification);
    this.container.appendChild(notification.element);

    // 触发动画
    setTimeout(() => {
      notification.element.classList.add('show');
    }, 10);

    // 自动移除
    if (duration > 0) {
      setTimeout(() => {
        this.remove(notification.id);
      }, duration);
    }

    return notification.id;
  },

  /**
   * 创建通知元素
   */
  createNotification({ title, message, type, actions }) {
    const id = 'notification_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const element = document.createElement('div');

    element.id = id;
    element.className = `modern-notification modern-notification-${type}`;
    element.style.cssText = `
      pointer-events: auto;
      margin-bottom: 16px;
      background: var(--glass-bg);
      backdrop-filter: blur(20px);
      border: 1px solid var(--glass-border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl);
      padding: 20px;
      transform: translateX(100%);
      transition: var(--transition-normal);
      opacity: 0;
    `;

    const typeIcons = {
      success: 'fas fa-check-circle text-success',
      error: 'fas fa-exclamation-circle text-danger',
      warning: 'fas fa-exclamation-triangle text-warning',
      info: 'fas fa-info-circle text-info'
    };

    const actionsHtml = actions.length > 0 ? `
      <div class="notification-actions mt-3">
        ${actions.map(action => `
          <button class="btn btn-sm btn-outline-primary me-2" onclick="(${action.callback.toString()})(); ModernNotificationSystem.remove('${id}')">
            ${action.text}
          </button>
        `).join('')}
      </div>
    ` : '';

    element.innerHTML = `
      <div class="d-flex align-items-start">
        <div class="me-3">
          <i class="${typeIcons[type] || typeIcons.info}"></i>
        </div>
        <div class="flex-grow-1">
          <div class="notification-title fw-semibold mb-1">${title}</div>
          <div class="notification-message text-muted">${message}</div>
          ${actionsHtml}
        </div>
        <button class="btn btn-sm btn-outline-secondary ms-2" onclick="ModernNotificationSystem.remove('${id}')">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;

    // 添加样式类以支持动画
    element.classList.add('animate__animated');

    return { id, element };
  },

  /**
   * 移除通知
   */
  remove(id) {
    const notification = this.notifications.find(n => n.id === id);
    if (!notification) return;

    notification.element.style.transform = 'translateX(100%)';
    notification.element.style.opacity = '0';

    setTimeout(() => {
      if (notification.element.parentNode) {
        notification.element.parentNode.removeChild(notification.element);
      }
      this.notifications = this.notifications.filter(n => n.id !== id);
    }, 300);
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    // 可以添加额外的事件监听器
  }
};

// 现代化导航栏事件处理器
const ModernNavbarHandler = {
  /**
   * 初始化导航栏事件处理
   */
  init() {
    this.bindNavigationEvents();
    this.bindActionButtons();
    this.bindDropdownEvents();
    this.initTooltips();
  },

  /**
   * 绑定导航链接事件
   */
  bindNavigationEvents() {
    document.querySelectorAll('.navbar-nav .nav-link[data-section]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.getAttribute('data-section');
        if (section) {
          this.handleNavigation(section, link);
        }
      });
    });
  },

  /**
   * 处理导航切换
   */
  handleNavigation(section, linkElement) {
    // 更新导航状态
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
      link.classList.remove('active');
    });
    linkElement.classList.add('active');

    // 切换页面内容
    if (window.Navigation) {
      window.Navigation.showSection(section);
    }

    // 添加视觉反馈
    linkElement.style.transform = 'scale(0.95)';
    setTimeout(() => {
      linkElement.style.transform = '';
    }, 150);
  },

  /**
   * 绑定操作按钮事件
   */
  bindActionButtons() {
    // 主题切换按钮
    const themeBtn = document.querySelector('[data-action="toggle-theme"]');
    if (themeBtn) {
      themeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleThemeToggle(themeBtn);
      });
    }

    // 通知中心按钮
    const notificationBtn = document.querySelector('[data-action="show-notifications"]');
    if (notificationBtn) {
      notificationBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleNotificationCenter(notificationBtn);
      });
    }
  },

  /**
   * 处理主题切换
   */
  handleThemeToggle(button) {
    const icon = button.querySelector('i');
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    // 更新主题
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // 更新图标
    if (newTheme === 'dark') {
      icon.className = 'fas fa-sun';
    } else {
      icon.className = 'fas fa-moon';
    }

    // 添加动画效果
    button.style.transform = 'rotate(180deg)';
    setTimeout(() => {
      button.style.transform = '';
    }, 300);

    // 显示通知
    ModernNotificationSystem.show({
      title: '主题切换',
      message: `已切换到${newTheme === 'dark' ? '深色' : '浅色'}模式`,
      type: 'success',
      duration: 2000
    });
  },

  /**
   * 处理通知中心
   */
  handleNotificationCenter(button) {
    // 添加点击动画
    button.style.transform = 'scale(0.9)';
    setTimeout(() => {
      button.style.transform = '';
    }, 150);

    // 模拟获取通知数据
    const notifications = [
      {
        id: 1,
        title: '新订单提醒',
        message: '客户张三提交了新的论文订单',
        time: '2分钟前',
        type: 'info',
        unread: true
      },
      {
        id: 2,
        title: '截止日期提醒',
        message: '论文《深度学习研究》将在明天截止',
        time: '1小时前',
        type: 'warning',
        unread: true
      },
      {
        id: 3,
        title: '系统维护通知',
        message: '系统将在今晚12点进行例行维护',
        time: '3小时前',
        type: 'info',
        unread: false
      }
    ];

    this.showNotificationPanel(notifications);
  },

  /**
   * 显示通知面板
   */
  showNotificationPanel(notifications) {
    const unreadCount = notifications.filter(n => n.unread).length;

    ModernNotificationSystem.show({
      title: `通知中心 (${unreadCount} 条未读)`,
      message: notifications.map(n => `
        <div class="notification-item ${n.unread ? 'unread' : ''}" style="padding: 8px 0; border-bottom: 1px solid rgba(0,0,0,0.1);">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <div class="fw-semibold">${n.title}</div>
              <div class="text-muted small">${n.message}</div>
            </div>
            <div class="text-muted small">${n.time}</div>
          </div>
        </div>
      `).join(''),
      type: 'info',
      duration: 8000,
      actions: [
        {
          text: '全部已读',
          callback: () => {
            console.log('标记所有通知为已读');
            // 更新通知徽章
            const badge = document.querySelector('.notification-badge');
            if (badge) {
              badge.textContent = '0';
              badge.style.display = 'none';
            }
          }
        },
        {
          text: '查看全部',
          callback: () => {
            console.log('查看所有通知');
            // 可以导航到通知页面
          }
        }
      ]
    });
  },

  /**
   * 绑定下拉菜单事件
   */
  bindDropdownEvents() {
    // 系统管理下拉菜单项
    document.querySelectorAll('.dropdown-item[data-action]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const action = item.getAttribute('data-action');
        this.handleDropdownAction(action, item);
      });
    });
  },

  /**
   * 处理下拉菜单动作
   */
  async handleDropdownAction(action, element) {
    switch (action) {
      case 'check-system-health':
        await this.checkSystemHealth();
        break;
      case 'show-system-info':
        await this.showSystemInfo();
        break;
      case 'show-settings':
        this.showSettings();
        break;
      default:
        console.log('未知的下拉菜单动作:', action);
    }
  },

  /**
   * 检查系统健康状态
   */
  async checkSystemHealth() {
    try {
      const response = await fetch('/api/v1/health');
      const data = await response.json();

      if (data.success) {
        const healthData = data.data;
        ModernNotificationSystem.show({
          title: '系统健康检查',
          message: `
            <div>状态: <span class="text-success fw-bold">${healthData.status}</span></div>
            <div>运行时间: ${Math.floor(healthData.uptime / 60)} 分钟</div>
            <div>内存使用: ${healthData.memory?.used || '未知'}</div>
            <div>数据库: <span class="text-success">${healthData.database}</span></div>
          `,
          type: 'success',
          duration: 5000
        });
      } else {
        throw new Error(data.message || '健康检查失败');
      }
    } catch (error) {
      console.error('健康检查失败:', error);
      ModernNotificationSystem.show({
        title: '系统健康检查',
        message: '检查失败: ' + error.message,
        type: 'error',
        duration: 4000
      });
    }
  },

  /**
   * 显示系统信息
   */
  async showSystemInfo() {
    try {
      const response = await fetch('/api/v1/info');
      const data = await response.json();

      if (data.success) {
        const info = data.data;
        ModernNotificationSystem.show({
          title: '系统信息',
          message: `
            <div><strong>系统名称:</strong> ${info.name}</div>
            <div><strong>版本:</strong> ${info.version}</div>
            <div><strong>环境:</strong> ${info.environment}</div>
            <div><strong>API版本:</strong> ${info.api_version}</div>
            <div class="mt-2"><strong>主要功能:</strong></div>
            <div>${info.features?.join(', ') || '无'}</div>
          `,
          type: 'info',
          duration: 6000
        });
      } else {
        throw new Error(data.message || '获取系统信息失败');
      }
    } catch (error) {
      console.error('获取系统信息失败:', error);
      ModernNotificationSystem.show({
        title: '系统信息',
        message: '获取失败: ' + error.message,
        type: 'error',
        duration: 4000
      });
    }
  },

  /**
   * 显示设置
   */
  showSettings() {
    ModernNotificationSystem.show({
      title: '系统设置',
      message: `
        <div>系统设置功能正在开发中...</div>
        <div class="mt-2">即将支持的功能:</div>
        <div>• 界面主题设置</div>
        <div>• 通知偏好设置</div>
        <div>• 数据备份设置</div>
        <div>• 用户权限管理</div>
      `,
      type: 'info',
      duration: 5000,
      actions: [
        {
          text: '了解更多',
          callback: () => {
            window.open('/api/v1', '_blank');
          }
        }
      ]
    });
  },

  /**
   * 初始化工具提示
   */
  initTooltips() {
    // 初始化原生工具提示或使用 Tippy.js
    if (window.tippy) {
      tippy('[title]', {
        content(reference) {
          return reference.getAttribute('title');
        },
        placement: 'bottom',
        arrow: true,
        delay: [500, 100],
        theme: 'modern',
        animation: 'fade'
      });
    }
  }
};

// 增强的全局事件处理器
const EnhancedGlobalEventHandler = {
  /**
   * 初始化增强的全局事件处理
   */
  init() {
    // 初始化现代通知系统
    ModernNotificationSystem.init();

    // 初始化现代导航栏处理器
    ModernNavbarHandler.init();

    // 绑定全局快捷键
    this.bindGlobalKeyboardShortcuts();

    // 绑定窗口事件
    this.bindWindowEvents();

    console.log('增强的全局事件处理器已初始化');
  },

  /**
   * 绑定全局快捷键
   */
  bindGlobalKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + K: 快速搜索
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        ModernNotificationSystem.show({
          title: '快速搜索',
          message: '快速搜索功能正在开发中...',
          type: 'info'
        });
      }

      // Alt + N: 通知中心
      if (e.altKey && e.key === 'n') {
        e.preventDefault();
        const notificationBtn = document.querySelector('[data-action="show-notifications"]');
        if (notificationBtn) {
          notificationBtn.click();
        }
      }

      // Alt + T: 主题切换
      if (e.altKey && e.key === 't') {
        e.preventDefault();
        const themeBtn = document.querySelector('[data-action="toggle-theme"]');
        if (themeBtn) {
          themeBtn.click();
        }
      }
    });
  },

  /**
   * 绑定窗口事件
   */
  bindWindowEvents() {
    // 窗口大小改变事件
    window.addEventListener('resize', this.debounce(() => {
      // 响应式处理
      this.handleResponsiveChanges();
    }, 250));

    // 页面可见性变化事件
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        // 页面重新可见时刷新数据
        this.handlePageVisible();
      }
    });
  },

  /**
   * 处理响应式变化
   */
  handleResponsiveChanges() {
    const width = window.innerWidth;

    if (width < 768) {
      // 移动端适配
      document.body.classList.add('mobile-view');
    } else {
      document.body.classList.remove('mobile-view');
    }
  },

  /**
   * 处理页面重新可见
   */
  handlePageVisible() {
    // 可以在这里添加数据刷新逻辑
    console.log('页面重新可见，可以刷新数据');
  },

  /**
   * 防抖函数
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
};

// 将现代通知系统暴露到全局
window.ModernNotificationSystem = ModernNotificationSystem;
window.ModernNavbarHandler = ModernNavbarHandler;
window.EnhancedGlobalEventHandler = EnhancedGlobalEventHandler;

// 自动初始化（如果页面已加载）
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    EnhancedGlobalEventHandler.init();
  });
} else {
  EnhancedGlobalEventHandler.init();
}