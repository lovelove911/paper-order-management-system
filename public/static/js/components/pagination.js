(function(window) {
  const Pagination = {
    render({ container, infoElement, pagination = {}, onChange, formatInfo, visibleCount = 5 }) {
      if (!container) return;
      const page = Math.max(1, Number(pagination.page) || 1);
      const totalPages = Math.max(0, Number(pagination.totalPages) || 0);
      const total = Math.max(0, Number(pagination.total) || 0);
      const limit = Number(pagination.limit) || CONFIG.PAGINATION.DEFAULT_PAGE_SIZE;
      const effectiveTotalPages = totalPages > 0 ? totalPages : 1;

      if (infoElement) {
        const text = typeof formatInfo === 'function'
          ? formatInfo({ page, totalPages, total, limit })
          : `共 ${total} 条记录，每页 ${limit} 条`;
        infoElement.textContent = text;
      }

      const ul = document.createElement('ul');
      ul.className = 'pagination mb-0';

      const createItem = (label, targetPage, disabled = false, active = false) => {
        const li = document.createElement('li');
        li.className = 'page-item';
        if (disabled) li.classList.add('disabled');
        if (active) li.classList.add('active');

        const link = document.createElement('a');
        link.className = 'page-link';
        link.href = '#';
        link.textContent = label;
        link.addEventListener('click', (event) => {
          event.preventDefault();
          if (disabled || active) return;
          if (typeof onChange === 'function') onChange(targetPage);
        });

        li.appendChild(link);
        return li;
      };

      ul.appendChild(createItem('上一页', Math.max(1, page - 1), page <= 1));

      const pages = this.calculateVisiblePages(page, effectiveTotalPages, visibleCount);
      pages.forEach((p) => ul.appendChild(createItem(String(p), p, false, p === page)));

      const isNextDisabled = totalPages > 0 ? page >= totalPages : true;
      const nextTarget = totalPages > 0 ? Math.min(totalPages, page + 1) : page;
      ul.appendChild(createItem('下一页', nextTarget, isNextDisabled));

      container.innerHTML = '';
      container.appendChild(ul);
    },

    calculateVisiblePages(current, total, visibleCount) {
      if (!total || total <= 1) return [1];
      const maxVisible = visibleCount || 5;
      let start = Math.max(1, current - Math.floor(maxVisible / 2));
      let end = start + maxVisible - 1;

      if (end > total) {
        end = total;
        start = Math.max(1, end - maxVisible + 1);
      }

      const pages = [];
      for (let i = start; i <= end; i += 1) {
        pages.push(i);
      }
      return pages;
    }
  };

  window.Components = window.Components || {};
  window.Components.Pagination = Pagination;
})(window);
