/**
 * 现代化UI组件管理器
 * @description: 管理SweetAlert2、Tippy.js等现代化UI组件
 */

const ModernUI = {
  // 初始化状态
  initialized: false,
  tooltips: [],

  /**
   * 初始化现代化UI组件
   */
  init() {
    if (this.initialized) return;

    console.log('初始化现代化UI组件...');

    // 初始化SweetAlert2
    this.initSweetAlert();

    // 初始化Tippy.js工具提示
    this.initTooltips();

    // 初始化现代化弹窗
    this.initModernModals();

    // 初始化通知系统
    this.initNotifications();

    this.initialized = true;
  },

  /**
   * 初始化SweetAlert2配置
   */
  initSweetAlert() {
    if (typeof Swal === 'undefined') return;

    // 设置全局默认配置
    Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-primary mx-2',
        cancelButton: 'btn btn-outline-secondary mx-2',
        popup: 'modern-swal-popup',
        title: 'modern-swal-title',
        content: 'modern-swal-content'
      },
      buttonsStyling: false,
      allowOutsideClick: false,
      allowEscapeKey: true,
      focusConfirm: false,
      reverseButtons: true
    });

    console.log('SweetAlert2已初始化');
  },

  /**
   * 初始化Tippy.js工具提示
   */
  initTooltips() {
    if (typeof tippy === 'undefined') return;

    // 清理现有的工具提示
    this.destroyTooltips();

    // 为所有带有title属性的元素添加工具提示
    const elementsWithTitles = document.querySelectorAll('[title]');
    elementsWithTitles.forEach(element => {
      const content = element.getAttribute('title');
      element.removeAttribute('title');

      const tooltip = tippy(element, {
        content: content,
        theme: 'modern',
        animation: 'scale',
        duration: [200, 150],
        delay: [500, 0],
        placement: 'top',
        arrow: true,
        interactive: false,
        hideOnClick: true
      });

      this.tooltips.push(tooltip);
    });

    // 为按钮添加特殊工具提示
    const buttons = document.querySelectorAll('.btn[data-tooltip]');
    buttons.forEach(button => {
      const content = button.getAttribute('data-tooltip');
      const tooltip = tippy(button, {
        content: content,
        theme: 'modern-button',
        animation: 'shift-away',
        duration: [300, 200],
        delay: [200, 0],
        placement: 'bottom',
        arrow: true,
        interactive: false
      });

      this.tooltips.push(tooltip);
    });

    console.log(`已初始化 ${this.tooltips.length} 个工具提示`);
  },

  /**
   * 销毁所有工具提示
   */
  destroyTooltips() {
    this.tooltips.forEach(tooltip => {
      if (tooltip && tooltip.destroy) {
        tooltip.destroy();
      }
    });
    this.tooltips = [];
  },

  /**
   * 初始化现代化模态框
   */
  initModernModals() {
    // 监听模态框事件
    document.addEventListener('show.bs.modal', (e) => {
      const modal = e.target;
      modal.classList.add('modern-modal-opening');

      // 添加背景模糊效果
      document.body.style.backdropFilter = 'blur(5px)';
    });

    document.addEventListener('shown.bs.modal', (e) => {
      const modal = e.target;
      modal.classList.remove('modern-modal-opening');
      modal.classList.add('modern-modal-opened');
    });

    document.addEventListener('hide.bs.modal', (e) => {
      const modal = e.target;
      modal.classList.remove('modern-modal-opened');
      modal.classList.add('modern-modal-closing');

      // 移除背景模糊效果
      document.body.style.backdropFilter = '';
    });

    document.addEventListener('hidden.bs.modal', (e) => {
      const modal = e.target;
      modal.classList.remove('modern-modal-closing');
    });
  },

  /**
   * 初始化通知系统
   */
  initNotifications() {
    // 创建通知容器
    if (!document.getElementById('notification-container')) {
      const container = document.createElement('div');
      container.id = 'notification-container';
      container.className = 'notification-container';
      container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        max-width: 400px;
        pointer-events: none;
      `;
      document.body.appendChild(container);
    }
  },

  /**
   * 显示现代化确认对话框
   * @param {Object} options - 配置选项
   */
  async showConfirm(options = {}) {
    if (typeof Swal === 'undefined') {
      console.error('SweetAlert2未加载');
      return confirm(options.title || '确认操作');
    }

    const defaultOptions = {
      title: '确认操作',
      text: '您确定要执行此操作吗？',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      reverseButtons: true,
      focusCancel: true,
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__zoomIn animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__zoomOut animate__faster'
      }
    };

    const result = await Swal.fire({ ...defaultOptions, ...options });
    return result.isConfirmed;
  },

  /**
   * 显示删除确认对话框
   * @param {Object} options - 配置选项
   */
  async showDeleteConfirm(options = {}) {
    if (typeof Swal === 'undefined') {
      return confirm('确认删除？此操作不可恢复！');
    }

    const defaultOptions = {
      title: '确认删除',
      text: '此操作不可恢复，您确定要删除吗？',
      icon: 'warning',
      iconColor: '#ef4444',
      showCancelButton: true,
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      reverseButtons: true,
      focusCancel: true,
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      customClass: {
        confirmButton: 'btn btn-danger mx-2',
        cancelButton: 'btn btn-outline-secondary mx-2'
      },
      showClass: {
        popup: 'animate__animated animate__shakeX animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__zoomOut animate__faster'
      }
    };

    const result = await Swal.fire({ ...defaultOptions, ...options });
    return result.isConfirmed;
  },

  /**
   * 显示成功消息
   * @param {string} title - 标题
   * @param {string} text - 内容
   * @param {Object} options - 额外选项
   */
  showSuccess(title = '操作成功', text = '', options = {}) {
    if (typeof Swal === 'undefined') {
      this.showNotification({ type: 'success', title, message: text });
      return;
    }

    const defaultOptions = {
      title: title,
      text: text,
      icon: 'success',
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false,
      toast: true,
      position: 'top-end',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: false,
      showClass: {
        popup: 'animate__animated animate__fadeInDown animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutUp animate__faster'
      }
    };

    return Swal.fire({ ...defaultOptions, ...options });
  },

  /**
   * 显示错误消息
   * @param {string} title - 标题
   * @param {string} text - 内容
   * @param {Object} options - 额外选项
   */
  showError(title = '操作失败', text = '', options = {}) {
    if (typeof Swal === 'undefined') {
      this.showNotification({ type: 'error', title, message: text });
      return;
    }

    const defaultOptions = {
      title: title,
      text: text,
      icon: 'error',
      confirmButtonText: '我知道了',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__shakeX animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOut animate__faster'
      }
    };

    return Swal.fire({ ...defaultOptions, ...options });
  },

  /**
   * 显示警告消息
   * @param {string} title - 标题
   * @param {string} text - 内容
   * @param {Object} options - 额外选项
   */
  showWarning(title = '注意', text = '', options = {}) {
    if (typeof Swal === 'undefined') {
      this.showNotification({ type: 'warning', title, message: text });
      return;
    }

    const defaultOptions = {
      title: title,
      text: text,
      icon: 'warning',
      confirmButtonText: '我知道了',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__headShake animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOut animate__faster'
      }
    };

    return Swal.fire({ ...defaultOptions, ...options });
  },

  /**
   * 显示信息消息
   * @param {string} title - 标题
   * @param {string} text - 内容
   * @param {Object} options - 额外选项
   */
  showInfo(title = '提示', text = '', options = {}) {
    if (typeof Swal === 'undefined') {
      this.showNotification({ type: 'info', title, message: text });
      return;
    }

    const defaultOptions = {
      title: title,
      text: text,
      icon: 'info',
      confirmButtonText: '我知道了',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeInUp animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOut animate__faster'
      }
    };

    return Swal.fire({ ...defaultOptions, ...options });
  },

  /**
   * 显示加载对话框
   * @param {string} title - 标题
   * @param {string} text - 内容
   * @param {Object} options - 额外选项
   */
  showLoading(title = '请稍候', text = '正在处理中...', options = {}) {
    if (typeof Swal === 'undefined') {
      console.log(`${title}: ${text}`);
      return;
    }

    const defaultOptions = {
      title: title,
      text: text,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeIn animate__faster'
      },
      willOpen: () => {
        Swal.showLoading();
      }
    };

    return Swal.fire({ ...defaultOptions, ...options });
  },

  /**
   * 显示进度条对话框
   * @param {string} title - 标题
   * @param {string} text - 内容
   * @param {number} progress - 初始进度 (0-100)
   */
  showProgress(title = '处理中...', text = '请稍候...', progress = 0) {
    if (typeof Swal === 'undefined') {
      console.log(`${title}: ${text} (${progress}%)`);
      return { update: () => {}, close: () => {} };
    }

    const swal = Swal.fire({
      title: title,
      html: `
        <div class="mb-3">
          <p class="text-muted mb-3">${text}</p>
          <div class="progress" style="height: 8px;">
            <div class="progress-bar bg-primary progress-bar-striped progress-bar-animated"
                 role="progressbar" style="width: ${progress}%"
                 aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"></div>
          </div>
          <div class="mt-2">
            <small class="text-muted progress-text">${progress}%</small>
          </div>
        </div>
      `,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeIn animate__faster'
      }
    });

    return {
      update: (newProgress, newText) => {
        const popup = Swal.getPopup();
        if (popup) {
          const progressBar = popup.querySelector('.progress-bar');
          const progressText = popup.querySelector('.progress-text');
          const textElement = popup.querySelector('.text-muted');

          if (progressBar) {
            progressBar.style.width = `${newProgress}%`;
            progressBar.setAttribute('aria-valuenow', newProgress);
          }
          if (progressText) {
            progressText.textContent = `${newProgress}%`;
          }
          if (newText && textElement) {
            textElement.textContent = newText;
          }
        }
      },
      close: () => Swal.close()
    };
  },

  /**
   * 关闭加载对话框
   */
  hideLoading() {
    if (typeof Swal === 'undefined') return;
    Swal.close();
  },

  /**
   * 显示自定义通知
   * @param {Object} options - 通知选项
   */
  showNotification(options = {}) {
    const defaultOptions = {
      type: 'info',
      title: '通知',
      message: '',
      duration: 5000,
      position: 'top-right'
    };

    const config = { ...defaultOptions, ...options };
    const container = document.getElementById('notification-container');

    if (!container) return;

    const notification = document.createElement('div');
    notification.className = `notification notification-${config.type}`;
    notification.style.cssText = `
      background: white;
      border-left: 4px solid var(--primary-dark);
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      margin-bottom: 10px;
      padding: 16px;
      pointer-events: auto;
      transform: translateX(100%);
      transition: all 0.3s ease-out;
      max-width: 100%;
      word-wrap: break-word;
    `;

    // 根据类型设置不同的颜色
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };

    notification.style.borderLeftColor = colors[config.type] || colors.info;

    notification.innerHTML = `
      <div class="d-flex align-items-start">
        <div class="flex-grow-1">
          <div class="fw-semibold text-dark">${config.title}</div>
          <div class="text-muted small mt-1">${config.message}</div>
        </div>
        <button class="btn-close btn-close-notification ms-2" type="button"></button>
      </div>
    `;

    container.appendChild(notification);

    // 动画显示
    requestAnimationFrame(() => {
      notification.style.transform = 'translateX(0)';
    });

    // 关闭按钮事件
    const closeBtn = notification.querySelector('.btn-close-notification');
    closeBtn.addEventListener('click', () => {
      this.removeNotification(notification);
    });

    // 自动关闭
    if (config.duration > 0) {
      setTimeout(() => {
        this.removeNotification(notification);
      }, config.duration);
    }

    return notification;
  },

  /**
   * 移除通知
   * @param {Element} notification - 通知元素
   */
  removeNotification(notification) {
    notification.style.transform = 'translateX(100%)';
    notification.style.opacity = '0';

    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  },

  /**
   * 显示输入对话框
   * @param {Object} options - 配置选项
   */
  async showInput(options = {}) {
    if (typeof Swal === 'undefined') {
      return prompt(options.title || '请输入');
    }

    const defaultOptions = {
      title: '请输入',
      input: 'text',
      inputPlaceholder: '请输入内容',
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      inputValidator: (value) => {
        if (!value || value.trim() === '') {
          return '请输入有效内容';
        }
      },
      showClass: {
        popup: 'animate__animated animate__fadeInUp animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutDown animate__faster'
      }
    };

    const result = await Swal.fire({ ...defaultOptions, ...options });
    return result.isConfirmed ? result.value : null;
  },

  /**
   * 显示多行文本输入对话框
   * @param {Object} options - 配置选项
   */
  async showTextarea(options = {}) {
    if (typeof Swal === 'undefined') {
      return prompt(options.title || '请输入');
    }

    const defaultOptions = {
      title: '请输入',
      input: 'textarea',
      inputPlaceholder: '请输入内容...',
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      inputValidator: (value) => {
        if (!value || value.trim() === '') {
          return '请输入有效内容';
        }
      },
      showClass: {
        popup: 'animate__animated animate__fadeInUp animate__faster'
      }
    };

    const result = await Swal.fire({ ...defaultOptions, ...options });
    return result.isConfirmed ? result.value : null;
  },

  /**
   * 显示选择对话框
   * @param {Object} options - 配置选项
   */
  async showSelect(options = {}) {
    if (typeof Swal === 'undefined') return null;

    const defaultOptions = {
      title: '请选择',
      input: 'select',
      inputOptions: {},
      inputPlaceholder: '请选择一个选项',
      showCancelButton: true,
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      inputValidator: (value) => {
        if (!value) {
          return '请选择一个选项';
        }
      },
      showClass: {
        popup: 'animate__animated animate__fadeInUp animate__faster'
      }
    };

    const result = await Swal.fire({ ...defaultOptions, ...options });
    return result.isConfirmed ? result.value : null;
  },

  /**
   * 显示图片预览对话框
   * @param {string} imageUrl - 图片URL
   * @param {string} title - 标题
   */
  showImagePreview(imageUrl, title = '图片预览') {
    if (typeof Swal === 'undefined') {
      window.open(imageUrl, '_blank');
      return;
    }

    return Swal.fire({
      title: title,
      imageUrl: imageUrl,
      imageAlt: title,
      showCloseButton: true,
      showConfirmButton: false,
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.8)',
      customClass: {
        image: 'img-fluid rounded shadow-lg'
      },
      showClass: {
        popup: 'animate__animated animate__zoomIn animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__zoomOut animate__faster'
      }
    });
  },

  /**
   * 显示HTML内容对话框
   * @param {Object} options - 配置选项
   */
  showHtml(options = {}) {
    if (typeof Swal === 'undefined') return;

    const defaultOptions = {
      title: '详细信息',
      html: '',
      showCloseButton: true,
      confirmButtonText: '确定',
      background: 'rgba(255, 255, 255, 0.95)',
      backdrop: 'rgba(0, 0, 0, 0.4)',
      showClass: {
        popup: 'animate__animated animate__fadeIn animate__faster'
      },
      width: '600px'
    };

    return Swal.fire({ ...defaultOptions, ...options });
  },

  /**
   * 刷新工具提示
   */
  refreshTooltips() {
    this.initTooltips();
  },

  /**
   * 销毁现代化UI组件
   */
  destroy() {
    this.destroyTooltips();

    // 移除通知容器
    const container = document.getElementById('notification-container');
    if (container) {
      container.remove();
    }

    this.initialized = false;
  }
};

  /**
   * Toast通知 - 快速显示简单消息
   * @param {string} type - 类型 (success, error, warning, info)
   * @param {string} message - 消息内容
   * @param {number} duration - 显示时长
   */
  toast(type, message, duration = 3000) {
    if (typeof Swal === 'undefined') {
      this.showNotification({ type, title: message, duration });
      return;
    }

    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: duration,
      timerProgressBar: true,
      background: 'rgba(255, 255, 255, 0.95)',
      showClass: {
        popup: 'animate__animated animate__fadeInRight animate__faster'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutRight animate__faster'
      },
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });

    const iconMap = {
      success: 'success',
      error: 'error',
      warning: 'warning',
      info: 'info'
    };

    return Toast.fire({
      icon: iconMap[type] || 'info',
      title: message
    });
  },

  /**
   * 快速Toast方法
   */
  toastSuccess(message, duration) {
    return this.toast('success', message, duration);
  },

  toastError(message, duration) {
    return this.toast('error', message, duration);
  },

  toastWarning(message, duration) {
    return this.toast('warning', message, duration);
  },

  toastInfo(message, duration) {
    return this.toast('info', message, duration);
  }
};

// 重写原来的UI.showAlert方法，使用现代化通知
if (window.UI) {
  window.UI.showAlert = function(message, type = 'info', duration = 5000) {
    ModernUI.showNotification({
      type: type === 'danger' ? 'error' : type,
      title: type === 'success' ? '成功' : type === 'error' || type === 'danger' ? '错误' : type === 'warning' ? '警告' : '提示',
      message: message,
      duration: duration
    });
  };

  // 重写确认对话框
  window.UI.showConfirm = ModernUI.showConfirm.bind(ModernUI);

  // 添加新的UI方法
  window.UI.toast = ModernUI.toast.bind(ModernUI);
  window.UI.showDeleteConfirm = ModernUI.showDeleteConfirm.bind(ModernUI);
  window.UI.showInput = ModernUI.showInput.bind(ModernUI);
  window.UI.showProgress = ModernUI.showProgress.bind(ModernUI);
}

// 页面加载完成后自动初始化
document.addEventListener('DOMContentLoaded', () => {
  ModernUI.init();
});

// 导出到全局
window.ModernUI = ModernUI;