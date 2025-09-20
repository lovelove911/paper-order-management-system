(function(window) {
  const Modal = {
    open(config = {}) {
      const {
        id,
        title = '',
        body = '',
        footer,
        content,
        size = '',
        container = document.body,
        backdrop = true,
        keyboard = true,
        focus = true,
        centered = false,
        scrollable = false,
        dialogClass = '',
        contentClass = '',
        closeButton = true,
        removeOnHidden = true,
        modalOptions = {},
        onCreate,
        onShown,
        onHide,
        onHidden
      } = config;

      const modalId = id || `modal-${Date.now()}`;
      const existing = document.getElementById(modalId);
      if (existing) {
        existing.remove();
      }

      const dialogClasses = ['modal-dialog'];
      if (size) dialogClasses.push(size);
      if (centered) dialogClasses.push('modal-dialog-centered');
      if (scrollable) dialogClasses.push('modal-dialog-scrollable');
      if (dialogClass) dialogClasses.push(dialogClass);

      const contentClasses = ['modal-content'];
      if (contentClass) contentClasses.push(contentClass);

      let modalInner = '';
      if (content) {
        modalInner = content;
      } else {
        const hasHeader = title !== null && title !== undefined;
        const hasFooter = footer !== null && footer !== undefined;
        modalInner = `
          ${hasHeader ? `
            <div class="modal-header">
              <h5 class="modal-title">${title}</h5>
              ${closeButton ? '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' : ''}
            </div>
          ` : ''}
          <div class="modal-body">${body || ''}</div>
          ${hasFooter ? `<div class="modal-footer">${footer || ''}</div>` : ''}
        `;
      }

      const modalTemplate = `
        <div class="modal fade" id="${modalId}" tabindex="-1" aria-hidden="true">
          <div class="${dialogClasses.join(' ')}">
            <div class="${contentClasses.join(' ')}">
              ${modalInner}
            </div>
          </div>
        </div>
      `;

      container.insertAdjacentHTML('beforeend', modalTemplate.trim());
      const element = container.querySelector(`#${modalId}`);
      if (!element) return null;

      const instance = new bootstrap.Modal(element, {
        backdrop,
        keyboard,
        focus,
        ...modalOptions
      });

      if (typeof onCreate === 'function') {
        onCreate(element, instance);
      }

      if (typeof onShown === 'function') {
        element.addEventListener('shown.bs.modal', () => onShown(element, instance), { once: true });
      }

      if (typeof onHide === 'function') {
        element.addEventListener('hide.bs.modal', () => onHide(element, instance));
      }

      element.addEventListener('hidden.bs.modal', () => {
        if (typeof onHidden === 'function') {
          onHidden(element, instance);
        }
        if (removeOnHidden) {
          element.remove();
        }
      }, { once: true });

      instance.show();

      return {
        id: modalId,
        element,
        instance,
        close() {
          instance.hide();
        },
        setBody(html) {
          const bodyElement = element.querySelector('.modal-body');
          if (bodyElement) bodyElement.innerHTML = html;
        },
        setFooter(html) {
          const footerElement = element.querySelector('.modal-footer');
          if (footerElement) footerElement.innerHTML = html;
        },
        setTitle(text) {
          const titleElement = element.querySelector('.modal-title');
          if (titleElement) titleElement.textContent = text;
        }
      };
    }
  };

  window.Components = window.Components || {};
  window.Components.Modal = Modal;
})(window);
