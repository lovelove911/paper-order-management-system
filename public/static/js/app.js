/**
 * 论文订单管理系统 - 主应用脚本
 * @description: 系统核心JavaScript功能
 */

// 全局配置
const CONFIG = {
  API_BASE: '/api/v1',
  REFRESH_INTERVAL: 30000, // 30秒刷新间隔
  DEBOUNCE_DELAY: 300,
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100
  }
};

// 全局状态管理
const AppState = {
  currentSection: 'dashboard',
  user: null,
  systemHealth: null,
  refreshIntervals: {}
};

// 工具函数
const Utils = window.Utils || {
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
  },

  /**
   * 格式化日期
   */
  formatDate(dateStr, format = 'YYYY-MM-DD HH:mm') {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '-';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes);
  },

  /**
   * 格式化金额
   */
  formatCurrency(amount) {
    if (amount === null || amount === undefined) return '¥0.00';
    return `¥${parseFloat(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
  },

  /**
   * 格式化文件大小
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  /**
   * 获取状态显示文本
   */
  getStatusText(status, type = 'order') {
    const statusMap = {
      order: {
        pending: '待处理',
        confirmed: '已确认',
        in_progress: '进行中',
        review: '待审核',
        revision: '修改中',
        completed: '已完成',
        delivered: '已交付',
        cancelled: '已取消'
      },
      expense: {
        pending: '待审批',
        approved: '已批准',
        rejected: '已拒绝'
      }
    };
    return statusMap[type]?.[status] || status;
  },

  /**
   * 获取状态样式类
   */
  getStatusClass(status) {
    const classMap = {
      pending: 'status-pending',
      confirmed: 'status-processing',
      in_progress: 'status-processing',
      review: 'status-processing',
      revision: 'status-processing',
      completed: 'status-completed',
      delivered: 'status-completed',
      cancelled: 'status-cancelled',
      approved: 'status-completed',
      rejected: 'status-cancelled'
    };
    return classMap[status] || 'status-pending';
  }
};

// API 请求封装
const API = {
  /**
   * 基础请求方法
   */
  async request(url, options = {}) {
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const config = { ...defaultOptions, ...options };
    const fullUrl = url.startsWith('http') ? url : `${CONFIG.API_BASE}${url}`;

    try {
      const response = await fetch(fullUrl, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API请求失败:', error);
      UI.showAlert('网络请求失败: ' + error.message, 'danger');
      throw error;
    }
  },

  /**
   * GET 请求
   */
  async get(url, params = {}) {
    const searchParams = new URLSearchParams(params);
    const urlWithParams = searchParams.toString() ? `${url}?${searchParams}` : url;
    return this.request(urlWithParams);
  },

  /**
   * POST 请求
   */
  async post(url, data = {}) {
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  /**
   * PUT 请求
   */
  async put(url, data = {}) {
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  /**
   * PATCH 请求
   */
  async patch(url, data = {}) {
    return this.request(url, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  /**
   * DELETE 请求
   */
  async delete(url) {
    return this.request(url, {
      method: 'DELETE'
    });
  }
};

// UI 交互管理
const UI = {
  /**
   * 显示提示消息
   */
  showAlert(message, type = 'info', duration = 5000) {
    const alertHtml = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        <i class="fas fa-${this.getAlertIcon(type)} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      </div>
    `;

    // 创建或获取提示容器
    let alertContainer = document.getElementById('alert-container');
    if (!alertContainer) {
      alertContainer = document.createElement('div');
      alertContainer.id = 'alert-container';
      alertContainer.className = 'position-fixed top-0 end-0 p-3';
      alertContainer.style.zIndex = '9999';
      document.body.appendChild(alertContainer);
    }

    // 添加提示
    const alertElement = document.createElement('div');
    alertElement.innerHTML = alertHtml;
    alertContainer.appendChild(alertElement.firstElementChild);

    // 自动移除
    if (duration > 0) {
      setTimeout(() => {
        const alert = alertContainer.querySelector('.alert');
        if (alert) {
          const bsAlert = new bootstrap.Alert(alert);
          bsAlert.close();
        }
      }, duration);
    }
  },

  /**
   * 获取提示图标
   */
  getAlertIcon(type) {
    const iconMap = {
      success: 'check-circle',
      danger: 'exclamation-triangle',
      warning: 'exclamation-circle',
      info: 'info-circle'
    };
    return iconMap[type] || 'info-circle';
  },

  /**
   * 显示加载状态
   */
  showLoading(element) {
    if (typeof element === 'string') {
      element = document.getElementById(element);
    }
    if (element) {
      element.innerHTML = '<div class="loading">加载中...</div>';
    }
  },

  /**
   * 显示确认对话框
   */
  async showConfirm(title, message, confirmText = '确认', cancelText = '取消') {
    return new Promise((resolve) => {
      const modalHtml = `
        <div class="modal fade" id="confirmModal" tabindex="-1">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">${title}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div class="modal-body">
                <p>${message}</p>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">${cancelText}</button>
                <button type="button" class="btn btn-primary" id="confirmBtn">${confirmText}</button>
              </div>
            </div>
          </div>
        </div>
      `;

      // 移除现有模态框
      const existingModal = document.getElementById('confirmModal');
      if (existingModal) {
        existingModal.remove();
      }

      // 添加新模态框
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      const modal = new bootstrap.Modal(document.getElementById('confirmModal'));

      // 绑定事件
      document.getElementById('confirmBtn').onclick = () => {
        modal.hide();
        resolve(true);
      };

      document.getElementById('confirmModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('confirmModal').remove();
        resolve(false);
      });

      modal.show();
    });
  }
};

// 导航管理
const Navigation = {
  /**
   * 初始化导航
   */
  init() {
    this.bindEvents();
    this.showSection(AppState.currentSection);
  },

  /**
   * 绑定导航事件
   */
  bindEvents() {
    // 导航链接点击事件
    document.querySelectorAll('[data-section]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = e.target.getAttribute('data-section') ||
                       e.target.closest('[data-section]').getAttribute('data-section');
        this.showSection(section);
      });
    });

    // 浏览器后退/前进事件
    window.addEventListener('popstate', (e) => {
      const section = e.state?.section || 'dashboard';
      this.showSection(section, false);
    });
  },

  /**
   * 显示指定部分
   */
  showSection(sectionName, pushState = true) {
    // 隐藏所有部分
    document.querySelectorAll('.content-section').forEach(section => {
      section.classList.add('d-none');
    });

    // 显示目标部分
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
      targetSection.classList.remove('d-none');
      AppState.currentSection = sectionName;

      // 更新导航状态
      this.updateNavigation(sectionName);

      // 更新浏览器历史
      if (pushState) {
        history.pushState({ section: sectionName }, '', `#${sectionName}`);
      }

      // 触发部分切换事件
      this.onSectionChange(sectionName);
    }
  },

  /**
   * 更新导航状态
   */
  updateNavigation(activeSectionName) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });

    const activeLink = document.querySelector(`[data-section="${activeSectionName}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }
  },

  /**
   * 部分切换回调
   */
  onSectionChange(sectionName) {
    // 清除现有刷新间隔
    Object.values(AppState.refreshIntervals).forEach(interval => {
      clearInterval(interval);
    });
    AppState.refreshIntervals = {};

    // 根据不同部分执行相应操作
    switch (sectionName) {
      case 'dashboard':
        if (window.Dashboard) {
          Dashboard.init();
        }
        break;
      case 'orders':
        if (window.Orders) {
          Orders.init();
        }
        break;
      case 'finance':
        if (window.Finance) {
          Finance.init();
        }
        break;
      case 'expenses':
        if (window.Expenses) {
          Expenses.init();
        }
        break;
      case 'files':
        if (window.Files) {
          Files.init();
        }
        break;
    }
  }
};

// 系统功能
const System = {
  /**
   * 检查系统健康状态
   */
  async checkHealth() {
    try {
      const response = await API.get('/system/health');
      AppState.systemHealth = response.data;
      UI.showAlert('系统运行正常', 'success');
      return response.data;
    } catch (error) {
      UI.showAlert('系统检查失败', 'danger');
      throw error;
    }
  },

  /**
   * 获取系统信息
   */
  async getInfo() {
    try {
      const response = await API.get('/system/info');
      this.showSystemInfo(response.data);
      return response.data;
    } catch (error) {
      UI.showAlert('获取系统信息失败', 'danger');
      throw error;
    }
  },

  /**
   * 显示系统信息模态框
   */
  showSystemInfo(info) {
    const modalHtml = `
      <div class="modal fade" id="systemInfoModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                <i class="fas fa-info-circle me-2"></i>系统信息
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row">
                <div class="col-md-6">
                  <h6>应用信息</h6>
                  <table class="table table-sm">
                    <tr><td>名称</td><td>${info.app?.name || '-'}</td></tr>
                    <tr><td>版本</td><td>${info.app?.version || '-'}</td></tr>
                    <tr><td>环境</td><td>${info.app?.env || '-'}</td></tr>
                    <tr><td>启动时间</td><td>${Utils.formatDate(info.app?.startTime)}</td></tr>
                  </table>
                </div>
                <div class="col-md-6">
                  <h6>系统信息</h6>
                  <table class="table table-sm">
                    <tr><td>Node.js</td><td>${info.system?.nodeVersion || '-'}</td></tr>
                    <tr><td>平台</td><td>${info.system?.platform || '-'}</td></tr>
                    <tr><td>CPU架构</td><td>${info.system?.arch || '-'}</td></tr>
                    <tr><td>内存使用</td><td>${info.system?.memory || '-'}</td></tr>
                  </table>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // 移除现有模态框
    const existingModal = document.getElementById('systemInfoModal');
    if (existingModal) {
      existingModal.remove();
    }

    // 添加并显示新模态框
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('systemInfoModal'));
    modal.show();

    // 清理模态框
    document.getElementById('systemInfoModal').addEventListener('hidden.bs.modal', () => {
      document.getElementById('systemInfoModal').remove();
    });
  }
};

// 全局函数（供HTML调用）
window.checkSystemHealth = () => System.checkHealth();
window.showSystemInfo = () => System.getInfo();
window.showAddOrderModal = () => {
  if (window.Orders) {
    Orders.init();
    Orders.openOrderModal('create');
  } else {
    console.log('新增订单');
  }
};
window.showUploadModal = () => {
  if (window.Files) {
    Files.init();
    Files.openUploadModal();
  } else {
    console.log('上传文件');
  }
};

// 全局事件委托处理器
const GlobalEventHandler = {
  /**
   * 初始化全局事件监听
   */
  init() {
    // 事件委托 - 处理所有 data-action 属性的点击事件
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;

      const action = target.getAttribute('data-action');
      this.handleAction(action, target, e);
    });
  },

  /**
   * 处理各种 data-action 事件
   */
  handleAction(action, element, event) {
    event.preventDefault();

    switch (action) {
      case 'show-notifications':
        this.showNotifications();
        break;
      case 'toggle-theme':
        this.toggleTheme();
        break;
      case 'check-system-health':
        this.checkSystemHealth();
        break;
      case 'show-system-info':
        this.showSystemInfo();
        break;
      case 'show-settings':
        this.showSettings();
        break;
      default:
        console.log('未知操作:', action);
    }
  },

  /**
   * 显示通知中心
   */
  showNotifications() {
    if (window.ModernUI && window.ModernUI.notification) {
      window.ModernUI.notification.show({
        title: '通知中心',
        message: '您有3条新通知',
        type: 'info',
        actions: [
          {
            text: '查看全部',
            callback: () => console.log('查看全部通知')
          },
          {
            text: '标记已读',
            callback: () => console.log('标记所有通知为已读')
          }
        ]
      });
    } else {
      alert('通知中心功能正在开发中...');
    }
  },

  /**
   * 切换主题
   */
  toggleTheme() {
    if (window.ThemeManager) {
      window.ThemeManager.toggleTheme();
    } else {
      console.log('主题切换功能正在开发中...');
    }
  },

  /**
   * 检查系统健康状态
   */
  async checkSystemHealth() {
    try {
      const response = await fetch(`${AppConfig.API_BASE}/health`);
      const data = await response.json();

      if (window.ModernUI && window.ModernUI.notification) {
        window.ModernUI.notification.show({
          title: '系统健康检查',
          message: `系统状态: ${data.data.status}\n运行时间: ${Math.floor(data.data.uptime / 60)} 分钟`,
          type: 'success'
        });
      } else {
        alert(`系统状态: ${data.data.status}\n运行时间: ${Math.floor(data.data.uptime / 60)} 分钟`);
      }
    } catch (error) {
      console.error('健康检查失败:', error);
      if (window.ModernUI && window.ModernUI.notification) {
        window.ModernUI.notification.show({
          title: '系统健康检查',
          message: '检查失败，请稍后重试',
          type: 'error'
        });
      } else {
        alert('健康检查失败，请稍后重试');
      }
    }
  },

  /**
   * 显示系统信息
   */
  showSystemInfo() {
    // 调用现有的系统信息功能
    if (window.showSystemInfo) {
      window.showSystemInfo();
    } else {
      console.log('系统信息功能正在开发中...');
    }
  },

  /**
   * 显示设置
   */
  showSettings() {
    if (window.ModernUI && window.ModernUI.notification) {
      window.ModernUI.notification.show({
        title: '系统设置',
        message: '设置功能正在开发中...',
        type: 'info'
      });
    } else {
      alert('系统设置功能正在开发中...');
    }
  }
};

// 应用初始化
document.addEventListener('DOMContentLoaded', () => {
  // 初始化全局事件处理器
  GlobalEventHandler.init();

  // 初始化导航
  Navigation.init();

  // 根据URL哈希显示对应部分
  const hash = window.location.hash.substring(1);
  if (hash && hash !== AppState.currentSection) {
    Navigation.showSection(hash);
  }

  console.log('论文订单管理系统已加载');
});
