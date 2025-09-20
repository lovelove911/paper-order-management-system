/**
 * 文件管理模块（S9：上传、列表、删除）
 */
(function(window, document) {
  const ENTITY_TYPES = [
    { value: 'order', label: '订单' },
    { value: 'customer', label: '客户' },
    { value: 'expense', label: '支出' },
    { value: 'system', label: '系统' }
  ];

  const FILE_TYPES = [
    { value: 'document', label: '文档' },
    { value: 'image', label: '图片' },
    { value: 'archive', label: '压缩包' },
    { value: 'other', label: '其他' }
  ];

  const FILE_STATUSES = [
    { value: 'completed', label: '已完成' },
    { value: 'uploading', label: '上传中' },
    { value: 'failed', label: '失败' },
    { value: 'deleted', label: '已删除' }
  ];

  const Files = {
    initialized: false,
    state: {
      filters: {
        keyword: '',
        entityType: '',
        fileType: '',
        status: 'completed',
        entityId: ''
      },
      pagination: {
        page: 1,
        limit: CONFIG.PAGINATION.DEFAULT_PAGE_SIZE,
        total: 0,
        totalPages: 0
      },
      loading: false,
      list: [],
      displayCount: 0
    },

    init() {
      if (this.initialized) {
        this.loadFiles();
        return;
      }

      this.cacheElements();
      this.populateFilterOptions();
      this.bindEvents();
      this.renderInitialState();
      this.initialized = true;
      this.loadFiles();
      console.log('[Files] module initialized');
    },

    cacheElements() {
      this.uploadBtn = document.getElementById('files-upload-btn');
      this.refreshBtn = document.getElementById('files-refresh-btn');
      this.filterForm = document.getElementById('files-filter-form');
      this.resetBtn = document.getElementById('files-filter-reset');
      this.keywordInput = document.getElementById('files-filter-keyword');
      this.entityTypeSelect = document.getElementById('files-filter-entity-type');
      this.fileTypeSelect = document.getElementById('files-filter-file-type');
      this.statusSelect = document.getElementById('files-filter-status');
      this.entityIdInput = document.getElementById('files-filter-entity-id');
      this.tableBody = document.getElementById('files-table-body');
      this.paginationInfo = document.getElementById('files-pagination-info');
      this.paginationContainer = document.getElementById('files-pagination');
      this.modalContainer = document.getElementById('modal-container') || document.body;
    },

    populateFilterOptions() {
      const appendOptions = (select, list) => {
        if (!select) return;
        list.forEach(({ value, label }) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = label;
          select.appendChild(option);
        });
      };

      appendOptions(this.entityTypeSelect, ENTITY_TYPES);
      appendOptions(this.fileTypeSelect, FILE_TYPES);
      appendOptions(this.statusSelect, FILE_STATUSES);
      if (this.statusSelect) {
        this.statusSelect.value = 'completed';
      }
    },

    bindEvents() {
      this.uploadBtn?.addEventListener('click', () => this.openUploadModal());
      this.refreshBtn?.addEventListener('click', () => this.loadFiles());

      this.filterForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        this.applyFilters();
      });

      this.resetBtn?.addEventListener('click', () => this.resetFilters());

      this.tableBody?.addEventListener('click', async (event) => {
        const actionElement = event.target.closest('[data-action]');
        if (!actionElement) return;
        const action = actionElement.getAttribute('data-action');
        const id = actionElement.getAttribute('data-id');
        if (action === 'delete') {
          await this.handleDelete(id);
        }
      });
    },

    renderInitialState() {
      if (this.tableBody) {
        this.tableBody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">暂无数据，稍后将展示文件列表。</td></tr>';
      }
      if (this.paginationInfo) {
        this.paginationInfo.textContent = '共 0 条记录';
      }
    },

    applyFilters() {
      this.state.filters.keyword = this.keywordInput?.value.trim() || '';
      this.state.filters.entityType = this.entityTypeSelect?.value || '';
      this.state.filters.fileType = this.fileTypeSelect?.value || '';
      this.state.filters.status = this.statusSelect?.value || '';
      this.state.filters.entityId = this.entityIdInput?.value || '';
      this.state.pagination.page = 1;
      this.loadFiles();
    },

    resetFilters() {
      this.filterForm?.reset();
      this.state.filters = {
        keyword: '',
        entityType: '',
        fileType: '',
        status: 'completed',
        entityId: ''
      };
      if (this.statusSelect) this.statusSelect.value = 'completed';
      this.state.pagination.page = 1;
      this.loadFiles();
    },

    async loadFiles() {
      if (this.state.loading) return;
      this.setLoading(true);

      const params = {
        page: this.state.pagination.page,
        limit: this.state.pagination.limit,
        entityType: this.state.filters.entityType,
        fileType: this.state.filters.fileType,
        status: this.state.filters.status || 'completed'
      };
      if (this.state.filters.entityId) {
        params.entityId = this.state.filters.entityId;
      }

      try {
        const response = await API.get('/files', params);
        let items = response?.data?.items || [];
        const pagination = response?.data?.pagination || {};

        if (this.state.filters.keyword) {
          const keyword = this.state.filters.keyword.toLowerCase();
          items = items.filter((item) => {
            const name = (item.original_name || item.filename || '').toLowerCase();
            return name.includes(keyword);
          });
        }

        this.state.list = items.slice();
        this.state.displayCount = items.length;
        this.renderTable(items);
        this.renderPagination(pagination);
      } catch (error) {
        console.error('[Files] load failed', error);
        UI.showAlert('加载文件列表失败，请稍后重试', 'danger');
        this.state.list = [];
        this.state.displayCount = 0;
        this.renderTable([]);
        this.renderPagination({});
      } finally {
        this.setLoading(false);
      }
    },

    renderTable(items = []) {
      if (!this.tableBody) return;
      this.tableBody.innerHTML = '';

      if (!Array.isArray(items) || items.length === 0) {
        this.tableBody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">暂无符合条件的文件。</td></tr>';
        return;
      }

      items.forEach((item) => {
        const row = document.createElement('tr');
        const statusBadge = this.formatStatusBadge(item.status);
        const entityLabel = this.formatEntityLabel(item);
        const fileLink = item.url || `/uploads/${item.filename}`;

        row.innerHTML = `
          <td data-label="文件名"><a href="${fileLink}" target="_blank">${item.original_name || item.filename}</a></td>
          <td data-label="类型">${item.file_type || '-'}</td>
          <td data-label="大小">${item.formatted_size || Utils.formatFileSize(item.file_size || 0)}</td>
          <td data-label="上传者">${item.uploaded_by || '-'}</td>
          <td data-label="关联对象">${entityLabel}</td>
          <td data-label="状态">${statusBadge}</td>
          <td data-label="上传时间">${Utils.formatDate(item.created_at)}</td>
          <td class="text-end" data-label="操作">
            <a class="btn btn-sm btn-outline-primary me-2" href="${fileLink}" target="_blank">下载</a>
            ${item.status !== 'uploading' ? `<button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${item.id}">删除</button>` : '<span class="text-muted">处理中</span>'}
          </td>
        `;
        this.tableBody.appendChild(row);
      });
    },

    renderPagination(pagination = {}) {
      const { page = 1, totalPages = 0, total = 0, limit = this.state.pagination.limit } = pagination;
      this.state.pagination.page = page;
      this.state.pagination.totalPages = totalPages;
      this.state.pagination.total = total;

      if (this.paginationInfo) {
        const keywordNote = this.state.filters.keyword ? `（当前页匹配 ${this.state.displayCount} 条）` : '';
        this.paginationInfo.textContent = `共 ${total} 条记录，每页 ${limit} 条${keywordNote}`;
      }

      if (!this.paginationContainer) return;
      const ul = document.createElement('ul');
      ul.className = 'pagination mb-0';

      const createPageItem = (label, targetPage, disabled = false, active = false) => {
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
          this.changePage(targetPage);
        });
        li.appendChild(link);
        return li;
      };

      ul.appendChild(createPageItem('上一页', Math.max(1, page - 1), page <= 1));
      const visiblePages = this.calculateVisiblePages(page, totalPages);
      visiblePages.forEach((p) => ul.appendChild(createPageItem(p, p, false, p === page)));
      ul.appendChild(createPageItem('下一页', Math.min(totalPages || 1, page + 1), page >= totalPages));

      this.paginationContainer.innerHTML = '';
      this.paginationContainer.appendChild(ul);
    },

    calculateVisiblePages(current, total) {
      if (!total || total <= 1) return [1];
      const pages = [];
      const maxVisible = 5;
      let start = Math.max(1, current - 2);
      let end = Math.min(total, start + maxVisible - 1);
      if (end - start < maxVisible - 1) {
        start = Math.max(1, end - maxVisible + 1);
      }
      for (let i = start; i <= end; i += 1) {
        pages.push(i);
      }
      return pages;
    },

    changePage(targetPage) {
      if (targetPage === this.state.pagination.page) return;
      this.state.pagination.page = targetPage;
      this.loadFiles();
    },

    setLoading(isLoading) {
      this.state.loading = isLoading;
      if (isLoading && this.tableBody) {
        this.tableBody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">正在加载文件数据...</td></tr>';
      }
    },

    formatStatusBadge(status) {
      const map = {
        completed: 'badge bg-success',
        uploading: 'badge bg-warning text-dark',
        failed: 'badge bg-danger',
        deleted: 'badge bg-secondary'
      };
      const label = FILE_STATUSES.find((s) => s.value === status)?.label || status;
      const cls = map[status] || 'badge bg-secondary';
      return `<span class="${cls}">${label}</span>`;
    },

    formatEntityLabel(file) {
      if (!file.entity_type) return '-';
      const label = ENTITY_TYPES.find((t) => t.value === file.entity_type)?.label || file.entity_type;
      if (file.entity_id) {
        return `${label} #${file.entity_id}`;
      }
      return label;
    },

    findFileById(id) {
      return this.state.list.find((item) => String(item.id) === String(id));
    },

    async handleDelete(id) {
      const confirmed = await UI.showConfirm('删除文件', '确定要删除该文件吗？删除后无法恢复。');
      if (!confirmed) return;
      try {
        await API.delete(`/files/${id}`);
        UI.showAlert('文件已删除', 'success');
        this.loadFiles();
      } catch (error) {
        console.error('[Files] delete failed', error);
      }
    },

    openUploadModal() {
      const modalId = 'fileUploadModal';
      const existing = document.getElementById(modalId);
      if (existing) existing.remove();

      const modalHtml = `
        <div class="modal fade" id="${modalId}" tabindex="-1">
          <div class="modal-dialog">
            <div class="modal-content">
              <form id="file-upload-form" enctype="multipart/form-data">
                <div class="modal-header">
                  <h5 class="modal-title">上传文件</h5>
                  <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                  <div class="mb-3">
                    <label class="form-label">选择文件<span class="text-danger">*</span></label>
                    <input type="file" class="form-control" name="file" required>
                    <div class="form-text">单个文件最大 10MB，支持常见文档和图片格式。</div>
                  </div>
                  <div class="mb-3">
                    <label class="form-label">关联类型</label>
                    <select class="form-select" name="entityType">
                      <option value="order">订单</option>
                      <option value="customer">客户</option>
                      <option value="expense">支出</option>
                      <option value="system">系统</option>
                    </select>
                  </div>
                  <div class="mb-3">
                    <label class="form-label">关联ID</label>
                    <input type="number" class="form-control" name="entityId" min="1" placeholder="可选">
                  </div>
                  <div class="mb-3">
                    <label class="form-label">描述</label>
                    <textarea class="form-control" name="description" rows="2"></textarea>
                  </div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                  <button type="submit" class="btn btn-primary">上传</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      `;

      this.modalContainer.insertAdjacentHTML('beforeend', modalHtml);
      const modalElement = document.getElementById(modalId);
      const modal = new bootstrap.Modal(modalElement);
      const form = modalElement.querySelector('#file-upload-form');

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const fileInput = form.querySelector('input[name="file"]');
        if (!fileInput.files?.length) {
          UI.showAlert('请选择要上传的文件', 'warning');
          return;
        }

        const formData = new FormData(form);
        form.querySelector('button[type="submit"]').disabled = true;

        try {
          const response = await fetch(`${CONFIG.API_BASE}/files/upload`, {
            method: 'POST',
            body: formData
          });

          const result = await response.json();
          if (!response.ok) {
            throw new Error(result.message || '上传失败');
          }

          UI.showAlert('文件上传成功', 'success');
          modal.hide();
          this.loadFiles();
        } catch (error) {
          UI.showAlert(`上传失败: ${error.message}`, 'danger');
          console.error('[Files] upload failed', error);
        } finally {
          form.querySelector('button[type="submit"]').disabled = false;
        }
      });

      modalElement.addEventListener('hidden.bs.modal', () => modalElement.remove());
      modal.show();
    }
  };

  window.Files = Files;
  window.__DEBUG__ = window.__DEBUG__ || {};
  window.__DEBUG__.listFiles = () => Files.loadFiles();
})(window, document);
