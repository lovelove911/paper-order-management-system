/**
 * 支出管理模块（S8：列表、筛选、审批）
 */
(function(window, document) {
  const EXPENSE_STATUSES = [
    { value: 'pending', label: '待审批' },
    { value: 'approved', label: '已批准' },
    { value: 'rejected', label: '已拒绝' }
  ];

  const EXPENSE_TYPES = [
    { value: 'material_cost', label: '材料成本' },
    { value: 'service_fee', label: '服务费用' },
    { value: 'platform_fee', label: '平台费用' },
    { value: 'refund', label: '退款' },
    { value: 'other', label: '其他' }
  ];

  const Expenses = {
    initialized: false,
    state: {
      filters: {
        keyword: '',
        status: '',
        type: '',
        categoryId: '',
        startDate: '',
        endDate: ''
      },
      pagination: {
        page: 1,
        limit: CONFIG.PAGINATION.DEFAULT_PAGE_SIZE,
        total: 0,
        totalPages: 0
      },
      sort: {
        field: 'expense_date',
        order: 'desc'
      },
      loading: false,
      list: [],
      displayCount: 0
    },

    init() {
      if (this.initialized) {
        this.loadExpenses();
        return;
      }

      this.cacheElements();
      this.populateFilterOptions();
      this.bindEvents();
      this.renderInitialState();
      this.initialized = true;
      this.loadExpenses();
      console.log('[Expenses] module initialized');
    },

    cacheElements() {
      this.createBtn = document.getElementById('expenses-create-btn');
      this.refreshBtn = document.getElementById('expenses-refresh-btn');
      this.filterForm = document.getElementById('expenses-filter-form');
      this.resetBtn = document.getElementById('expenses-filter-reset');
      this.keywordInput = document.getElementById('expenses-filter-keyword');
      this.statusSelect = document.getElementById('expenses-filter-status');
      this.typeSelect = document.getElementById('expenses-filter-type');
      this.categoryInput = document.getElementById('expenses-filter-category');
      this.startInput = document.getElementById('expenses-filter-start');
      this.endInput = document.getElementById('expenses-filter-end');
      this.tableElement = document.getElementById('expenses-table');
      this.tableBody = this.tableElement?.querySelector('tbody') || document.getElementById('expenses-table-body');
      this.paginationInfo = document.getElementById('expenses-pagination-info');
      this.paginationContainer = document.getElementById('expenses-pagination');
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

      appendOptions(this.statusSelect, EXPENSE_STATUSES);
      appendOptions(this.typeSelect, EXPENSE_TYPES);
    },

    bindEvents() {
      this.createBtn?.addEventListener('click', () => this.openExpenseModal());
      this.refreshBtn?.addEventListener('click', () => this.loadExpenses());

      this.filterForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        this.applyFilters();
      });

      this.resetBtn?.addEventListener('click', () => this.resetFilters());

      document.querySelectorAll('#expenses-table thead th[data-sort]').forEach((th) => {
        th.addEventListener('click', () => {
          const field = th.getAttribute('data-sort');
          this.handleSort(field);
        });
      });

      this.tableBody?.addEventListener('click', async (event) => {
        const actionElement = event.target.closest('[data-action]');
        if (!actionElement) return;

        const action = actionElement.getAttribute('data-action');
        const id = actionElement.getAttribute('data-id');
        const expense = this.findExpenseById(id);
        if (!expense) {
          UI.showAlert('未找到支出记录', 'warning');
          return;
        }

        if (action === 'approve') {
          await this.handleApproval(expense, true);
        } else if (action === 'reject') {
          await this.handleApproval(expense, false);
        }
      });
    },

    renderInitialState() {
      if (this.tableElement && window.Components?.Table) {
        window.Components.Table.render(this.tableElement, this.getTableColumns(), [], {
          emptyText: '暂无数据，稍后将展示支出列表。'
        });
      } else if (this.tableBody) {
        this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">暂无数据，稍后将展示支出列表。</td></tr>';
      }
      if (this.paginationInfo) {
        this.paginationInfo.textContent = '共 0 条记录';
      }
    },

    applyFilters() {
      this.state.filters.keyword = this.keywordInput?.value.trim() || '';
      this.state.filters.status = this.statusSelect?.value || '';
      this.state.filters.type = this.typeSelect?.value || '';
      this.state.filters.categoryId = this.categoryInput?.value || '';
      this.state.filters.startDate = this.startInput?.value || '';
      this.state.filters.endDate = this.endInput?.value || '';
      this.state.pagination.page = 1;
      this.loadExpenses();
    },

    resetFilters() {
      this.filterForm?.reset();
      this.state.filters = {
        keyword: '',
        status: '',
        type: '',
        categoryId: '',
        startDate: '',
        endDate: ''
      };
      this.state.pagination.page = 1;
      this.loadExpenses();
    },

    handleSort(field) {
      if (!field) return;
      if (this.state.sort.field === field) {
        this.state.sort.order = this.state.sort.order === 'asc' ? 'desc' : 'asc';
      } else {
        this.state.sort.field = field;
        this.state.sort.order = 'asc';
      }
      this.updateSortIndicators();
      this.loadExpenses();
    },

    updateSortIndicators() {
      document.querySelectorAll('#expenses-table thead th[data-sort]').forEach((th) => {
        const field = th.getAttribute('data-sort');
        const icon = th.querySelector('i');
        if (!icon) return;
        if (field === this.state.sort.field) {
          icon.className = this.state.sort.order === 'asc' ? 'fas fa-sort-up ms-1' : 'fas fa-sort-down ms-1';
        } else {
          icon.className = 'fas fa-sort ms-1';
        }
      });
    },

    async loadExpenses() {
      if (this.state.loading) return;
      this.setLoading(true);

      const params = {
        page: this.state.pagination.page,
        limit: this.state.pagination.limit,
        sort: this.state.sort.field,
        order: this.state.sort.order,
        status: this.state.filters.status,
        type: this.state.filters.type,
        categoryId: this.state.filters.categoryId,
        startDate: this.state.filters.startDate,
        endDate: this.state.filters.endDate
      };

      try {
        const response = await API.get('/expenses', params);
        let items = response?.data?.items || [];
        const pagination = response?.data?.pagination || {};

        if (this.state.filters.keyword) {
          const keyword = this.state.filters.keyword.toLowerCase();
          items = items.filter((item) => {
            const mix = `${item.description || ''} ${item.created_by || ''}`.toLowerCase();
            return mix.includes(keyword);
          });
        }

        this.state.list = items.slice();
        this.state.displayCount = items.length;
        this.renderTable(items);
        this.renderPagination(pagination);
      } catch (error) {
        console.error('[Expenses] load failed', error);
        UI.showAlert('加载支出列表失败，请稍后重试', 'danger');
        this.state.list = [];
        this.state.displayCount = 0;
        this.renderTable([]);
        this.renderPagination({});
      } finally {
        this.setLoading(false);
      }
    },

    renderTable(items = []) {
      if (!this.tableElement) return;

      const rows = Array.isArray(items) ? items.slice() : [];

      if (window.Components?.Table) {
        window.Components.Table.render(this.tableElement, this.getTableColumns(), rows, {
          emptyText: '暂无符合条件的支出记录。'
        });
      } else if (this.tableBody) {
        if (!rows.length) {
          this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">暂无符合条件的支出记录。</td></tr>';
          return;
        }
        this.tableBody.innerHTML = '';
        rows.forEach((item) => {
          const row = document.createElement('tr');
          const statusText = Utils.getStatusText(item.status, 'expense');
          const badgeClass = item.status === 'approved'
            ? 'badge bg-success'
            : item.status === 'rejected'
              ? 'badge bg-danger'
              : 'badge bg-warning text-dark';
          const typeLabel = EXPENSE_TYPES.find((t) => t.value === item.expense_type)?.label || item.expense_type;

          row.innerHTML = `
            <td>${Utils.formatCurrency(item.amount)}</td>
            <td>${typeLabel}</td>
            <td>${item.category?.name || item.category_id || '-'}</td>
            <td>${item.order?.order_number || item.order_id || '-'}</td>
            <td>${item.payment_method || '-'}</td>
            <td>${item.description || '-'}</td>
            <td><span class="${badgeClass}">${statusText}</span></td>
            <td>${Utils.formatDate(item.expense_date, 'YYYY-MM-DD')}</td>
            <td class="text-end">
              ${item.status === 'pending'
                ? `<button class=\"btn btn-sm btn-outline-success me-2\" data-action=\"approve\" data-id=\"${item.id}\">批准</button>
                   <button class=\"btn btn-sm btn-outline-danger\" data-action=\"reject\" data-id=\"${item.id}\">拒绝</button>`
                : '<span class="text-muted">--</span>'}
            </td>
          `;
          this.tableBody.appendChild(row);
        });
      }
    },

    getTableColumns() {
      if (this.tableColumns) return this.tableColumns;
      this.tableColumns = [
        {
          key: 'amount',
          label: '金额',
          render: (item) => Utils.formatCurrency(item.amount)
        },
        {
          key: 'expense_type',
          label: '类型',
          render: (item) => EXPENSE_TYPES.find((t) => t.value === item.expense_type)?.label || item.expense_type || '-'
        },
        {
          key: 'category',
          label: '分类',
          render: (item) => item.category?.name || item.category_id || '-'
        },
        {
          key: 'order_id',
          label: '关联订单',
          render: (item) => item.order?.order_number || item.order_id || '-'
        },
        { key: 'payment_method', label: '支付方式', fallback: '-' },
        { key: 'description', label: '描述', fallback: '-' },
        {
          key: 'status',
          label: '状态',
          render: (item) => {
            const statusText = Utils.getStatusText(item.status, 'expense');
            const badgeClass = item.status === 'approved'
              ? 'badge bg-success'
              : item.status === 'rejected'
                ? 'badge bg-danger'
                : 'badge bg-warning text-dark';
            return `<span class="${badgeClass}">${statusText}</span>`;
          }
        },
        {
          key: 'expense_date',
          label: '支出日期',
          render: (item) => Utils.formatDate(item.expense_date, 'YYYY-MM-DD')
        },
        {
          key: 'actions',
          label: '操作',
          className: 'text-end',
          render: (item) => item.status === 'pending'
            ? `<button class="btn btn-sm btn-outline-success me-2" data-action="approve" data-id="${item.id}">批准</button>
               <button class="btn btn-sm btn-outline-danger" data-action="reject" data-id="${item.id}">拒绝</button>`
            : '<span class="text-muted">--</span>'
        }
      ];
      return this.tableColumns;
    },

    renderPagination(pagination = {}) {
      const { page = 1, totalPages = 0, total = 0, limit = this.state.pagination.limit } = pagination;
      this.state.pagination.page = page;
      this.state.pagination.totalPages = totalPages;
      this.state.pagination.total = total;
      this.state.pagination.limit = limit;

      const keywordNote = this.state.filters.keyword ? `（当前页匹配 ${this.state.displayCount} 条）` : '';

      if (window.Components?.Pagination) {
        window.Components.Pagination.render({
          container: this.paginationContainer,
          infoElement: this.paginationInfo,
          pagination: { page, totalPages, total, limit },
          formatInfo: ({ total: totalItems, limit: pageSize }) => `共 ${totalItems} 条记录，每页 ${pageSize} 条${keywordNote}`,
          onChange: (targetPage) => this.changePage(targetPage)
        });
      } else if (this.paginationInfo) {
        this.paginationInfo.textContent = `共 ${total} 条记录，每页 ${limit} 条${keywordNote}`;
      }
    },

    changePage(targetPage) {
      if (targetPage === this.state.pagination.page) return;
      this.state.pagination.page = targetPage;
      this.loadExpenses();
    },

    setLoading(isLoading) {
      this.state.loading = isLoading;
      if (isLoading && this.tableBody) {
        this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">正在加载支出数据...</td></tr>';
      }
    },

    findExpenseById(id) {
      return this.state.list.find((item) => String(item.id) === String(id));
    },

    async handleApproval(expense, approved) {
      try {
        await API.patch(`/expenses/${expense.id}/approve`, { approved });
        UI.showAlert(`支出已${approved ? '批准' : '拒绝'}`, 'success');
        this.loadExpenses();
      } catch (error) {
        console.error('[Expenses] approval failed', error);
      }
    },

    openExpenseModal() {
      const modalComponent = window.Components?.Modal;
      if (!modalComponent) {
        console.warn('[Expenses] Modal component is not available');
        return;
      }

      modalComponent.open({
        id: 'expenseFormModal',
        title: '新增支出',
        body: this.getExpenseFormBody(),
        footer: `
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
          <button type="submit" class="btn btn-primary" form="expense-form">创建支出</button>
        `,
        onCreate: (element, instance) => {
          this.setupExpenseForm(element, instance);
        }
      });
    },

    getExpenseFormBody() {
      return `
        <form id="expense-form">
          <div class="mb-3">
            <label class="form-label">金额（¥）<span class="text-danger">*</span></label>
            <input type="number" class="form-control" name="amount" min="0" step="0.01" required>
          </div>
          <div class="mb-3">
            <label class="form-label">支出类型<span class="text-danger">*</span></label>
            <select class="form-select" name="expense_type" required>
              ${EXPENSE_TYPES.map((type) => `<option value="${type.value}">${type.label}</option>`).join('')}
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label">分类ID<span class="text-danger">*</span></label>
            <input type="number" class="form-control" name="category_id" min="1" required>
          </div>
          <div class="mb-3">
            <label class="form-label">关联订单</label>
            <input type="number" class="form-control" name="order_id" min="1" placeholder="可选">
          </div>
          <div class="mb-3">
            <label class="form-label">支出日期<span class="text-danger">*</span></label>
            <input type="date" class="form-control" name="expense_date" required>
          </div>
          <div class="mb-3">
            <label class="form-label">支付方式<span class="text-danger">*</span></label>
            <select class="form-select" name="payment_method" required>
              <option value="cash">现金</option>
              <option value="alipay">支付宝</option>
              <option value="wechat">微信支付</option>
              <option value="bank_transfer">银行转账</option>
              <option value="other">其他</option>
            </select>
          </div>
          <div class="mb-3">
            <label class="form-label">描述<span class="text-danger">*</span></label>
            <textarea class="form-control" name="description" rows="3" required></textarea>
          </div>
        </form>
      `;
    },

    setupExpenseForm(element, instance) {
      const form = element.querySelector('#expense-form');
      if (!form) return;

      const submitBtn = element.querySelector('[type="submit"][form="expense-form"]');

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const payload = Object.fromEntries(new FormData(form).entries());
        const validator = window.Components?.FormValidator;
        const validation = validator ? validator.validate(payload, this.getExpenseValidationRules()) : { valid: true };
        if (!validation.valid) {
          UI.showAlert(validation.message, 'warning');
          return;
        }

        const normalized = { ...payload };
        normalized.amount = parseFloat(payload.amount);
        normalized.category_id = parseInt(payload.category_id, 10);
        if (payload.order_id) {
          const orderId = parseInt(payload.order_id, 10);
          if (!Number.isNaN(orderId)) {
            normalized.order_id = orderId;
          } else {
            delete normalized.order_id;
          }
        } else {
          delete normalized.order_id;
        }

        if (submitBtn) submitBtn.disabled = true;

        try {
          await API.post('/expenses', normalized);
          UI.showAlert('支出记录已创建', 'success');
          instance.hide();
          this.loadExpenses();
        } catch (error) {
          console.error('[Expenses] save failed', error);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    },

    getExpenseValidationRules() {
      return {
        amount: [{ type: 'number', min: 0.01, message: '请输入支出金额' }],
        expense_type: [{ type: 'required', message: '请选择支出类型' }],
        category_id: [{ type: 'integer', min: 1, message: '请输入分类ID' }],
        expense_date: [{ type: 'required', message: '请选择支出日期' }],
        payment_method: [{ type: 'trimmed', message: '请选择支付方式' }],
        description: [{ type: 'trimmed', message: '请填写支出描述' }],
        order_id: [{ type: 'integer', min: 1, optional: true, message: '关联订单需为正整数' }]
      };
    }
  };

  window.Expenses = Expenses;
})(window, document);
