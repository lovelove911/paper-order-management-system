(function(window) {
  const Table = {
    render(tableElement, columns = [], rows = [], options = {}) {
      if (!tableElement) return;
      const tbody = tableElement.querySelector('tbody');
      if (!tbody) return;

      if (!Array.isArray(rows) || rows.length === 0) {
        const colspan = columns.length || tableElement.querySelectorAll('thead th').length || 1;
        tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center py-4 text-muted">${options.emptyText || '暂无数据'}</td></tr>`;
        return;
      }

      const getRowClass = typeof options.rowClassName === 'function' ? options.rowClassName : null;
      const getRowAttributes = typeof options.rowAttributes === 'function' ? options.rowAttributes : null;

      tbody.innerHTML = rows.map((row, index) => {
        const rowClass = getRowClass ? getRowClass(row, index) : '';
        const rowAttrs = this.buildAttributeString(getRowAttributes ? getRowAttributes(row, index) : {});
        const cells = columns.map((col) => {
          const content = typeof col.render === 'function' ? col.render(row, index) : this.resolveValue(row, col.key);
          const cellClass = col.className ? ` class="${col.className}"` : '';
          const cellAttrs = this.buildAttributeString(col.attributes || {});
          const fallback = content === null || content === undefined || content === '' ? (col.fallback ?? '-') : content;
          const labelText = col.label || (typeof col.header === 'string' ? col.header : '');
          const dataLabel = labelText ? ` data-label="${this.escapeAttribute(labelText)}"` : '';
          return `<td${cellClass}${cellAttrs}${dataLabel}>${fallback}</td>`;
        }).join('');
        return `<tr${rowClass ? ` class="${rowClass}"` : ''}${rowAttrs}>${cells}</tr>`;
      }).join('');

      if (typeof options.onRowClick === 'function') {
        tbody.querySelectorAll('tr').forEach((tr, idx) => {
          tr.addEventListener('click', () => options.onRowClick(rows[idx]));
          tr.style.cursor = 'pointer';
        });
      }
    },

    resolveValue(row, key) {
      if (!key) return '';
      if (key.includes('.')) {
        return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), row);
      }
      return row[key];
    },

    buildAttributeString(attrs = {}) {
      return Object.entries(attrs)
        .filter(([, value]) => value !== undefined && value !== null && value !== '')
        .map(([attr, value]) => {
          const safeValue = this.escapeAttribute(value);
          return ` ${attr}="${safeValue}"`;
        })
        .join('');
    },

    escapeAttribute(value) {
      return String(value).replace(/"/g, '&quot;');
    }
  };

  // 直接导出到全局，避免Components被弃用的警告
  window.Table = Table;

  // 向后兼容
  if (!window.Components) {
    window.Components = {};
  }
  window.Components.Table = Table;
})(window);
