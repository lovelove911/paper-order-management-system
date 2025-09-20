/**
 * 订单管理模块（S5：详情、日志与文件）
 * @version: 1.2 - 完整删除功能版本（已修复客户选择框bug + 订单删除功能）
 */
console.log('[Orders] v1.2 - 订单管理模块已加载 (完整删除功能版本)');
(function(window, document) {
  const ORDER_STATUSES = [
    { value: 'pending', label: '待处理' },
    { value: 'confirmed', label: '已确认' },
    { value: 'in_progress', label: '进行中' },
    { value: 'review', label: '待审核' },
    { value: 'revision', label: '修改中' },
    { value: 'completed', label: '已完成' },
    { value: 'delivered', label: '已交付' },
    { value: 'cancelled', label: '已取消' }
  ];

  const ORDER_PRIORITIES = [
    { value: 'low', label: '低' },
    { value: 'medium', label: '中' },
    { value: 'high', label: '高' },
    { value: 'urgent', label: '紧急' }
  ];

  const Orders = {
    initialized: false,
    state: {
      filters: {
        keyword: '',
        status: '',
        priority: '',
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
        field: 'created_at',
        order: 'desc'
      },
      loading: false
    },

    init() {
      if (this.initialized) {
        this.loadOrders();
        return;
      }

      this.cacheElements();
      this.populateFilterOptions();
      this.bindEvents();
      this.renderInitialState();
      this.initialized = true;
      this.loadOrders();
      console.log('[Orders] module initialized');
    },

    cacheElements() {
      this.section = document.getElementById('orders-section');
      this.createBtn = document.getElementById('orders-create-btn');
      this.batchParseBtn = document.getElementById('orders-batch-parse-btn');
      this.refreshBtn = document.getElementById('orders-refresh-btn');
      this.filterForm = document.getElementById('orders-filter-form');
      this.resetBtn = document.getElementById('orders-filter-reset');
      this.keywordInput = document.getElementById('orders-filter-keyword');
      this.statusSelect = document.getElementById('orders-filter-status');
      this.prioritySelect = document.getElementById('orders-filter-priority');
      this.startInput = document.getElementById('orders-filter-start');
      this.endInput = document.getElementById('orders-filter-end');
      this.tableElement = document.getElementById('orders-table');
      this.tableBody = this.tableElement?.querySelector('tbody') || document.getElementById('orders-table-body');
      this.emptyRow = document.getElementById('orders-table-empty');
      this.paginationInfo = document.getElementById('orders-pagination-info');
      this.paginationContainer = document.getElementById('orders-pagination');
      this.modalContainer = document.getElementById('modal-container') || document.body;

      this.batchParseModal = document.getElementById('batch-parse-modal');
      this.batchParseTextarea = document.getElementById('batch-parse-text');
      this.batchParseParseBtn = document.getElementById('batch-parse-btn');
      this.batchParseClearBtn = document.getElementById('batch-parse-clear-btn');
      this.batchParsePreview = document.getElementById('batch-parse-preview');
      this.parsedCount = document.getElementById('parsed-count');
      this.batchParseSubmitBtn = document.getElementById('batch-parse-submit-btn');
      this.parsedOrders = [];
    },

    populateFilterOptions() {
      if (this.statusSelect) {
        ORDER_STATUSES.forEach(({ value, label }) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = label;
          this.statusSelect.appendChild(option);
        });
      }

      if (this.prioritySelect) {
        ORDER_PRIORITIES.forEach(({ value, label }) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = label;
          this.prioritySelect.appendChild(option);
        });
      }
    },

    bindEvents() {
      if (this.createBtn) {
        this.createBtn.addEventListener('click', () => this.handleCreate());
      }
      if (this.refreshBtn) {
        this.refreshBtn.addEventListener('click', () => this.handleRefresh());
      }
      if (this.batchParseBtn) {
        this.batchParseBtn.addEventListener('click', () => this.openBatchParseModal());
      }
      if (this.filterForm) {
        this.filterForm.addEventListener('submit', (event) => {
          event.preventDefault();
          this.applyFilters();
        });
      }
      if (this.resetBtn) {
        this.resetBtn.addEventListener('click', () => {
          this.resetFilters();
        });
      }

      document.querySelectorAll('#orders-table thead th[data-sort]').forEach((th) => {
        th.addEventListener('click', () => {
          const field = th.getAttribute('data-sort');
          this.handleSort(field);
        });
      });

      if (this.tableBody) {
        this.tableBody.addEventListener('click', (event) => {
          const actionElement = event.target.closest('[data-action]');
          if (!actionElement) return;

          const action = actionElement.getAttribute('data-action');
          const id = actionElement.getAttribute('data-id');
          const order = this.findOrderById(id);
          if (!order) {
            UI.showAlert('未找到对应订单', 'warning');
            return;
          }

          switch (action) {
            case 'detail':
              this.openDetailDrawer(order.id);
              break;
            case 'edit':
              this.openOrderModal('edit', order);
              break;
            case 'status':
              this.openStatusModal(order);
              break;
            case 'delete':
              this.confirmDeleteOrder(order);
              break;
            default:
              break;
          }
        });
      }
    },

    renderInitialState() {
      // 设置默认文本
      if (this.paginationInfo) {
        this.paginationInfo.textContent = '共 0 条记录';
      }
      if (this.tableElement && window.Components?.Table) {
        window.Components.Table.render(this.tableElement, this.getTableColumns(), [], {
          emptyText: '暂无数据，稍后将展示订单列表。'
        });
      } else if (this.tableBody) {
        this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">暂无数据，稍后将展示订单列表。</td></tr>';
      }
    },

    handleCreate() {
      console.log('[Orders] create order (stub action)');
      window.showAddOrderModal?.();
    },

    handleRefresh() {
      this.loadOrders();
    },

    applyFilters() {
      const keyword = this.keywordInput?.value.trim() || '';
      const status = this.statusSelect?.value || '';
      const priority = this.prioritySelect?.value || '';
      const startDate = this.startInput?.value || '';
      const endDate = this.endInput?.value || '';

      this.state.filters = { keyword, status, priority, startDate, endDate };
      this.state.pagination.page = 1;
      this.loadOrders();
    },

    resetFilters() {
      this.filterForm?.reset();
      this.state.filters = {
        keyword: '',
        status: '',
        priority: '',
        startDate: '',
        endDate: ''
      };
      this.state.pagination.page = 1;
      this.loadOrders();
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
      this.loadOrders();
    },

    updateSortIndicators() {
      document.querySelectorAll('#orders-table thead th[data-sort]').forEach((th) => {
        const field = th.getAttribute('data-sort');
        const icon = th.querySelector('i');
        if (!icon) return;

        if (field === this.state.sort.field) {
          icon.className = this.state.sort.order === 'asc'
            ? 'fas fa-sort-up ms-1'
            : 'fas fa-sort-down ms-1';
        } else {
          icon.className = 'fas fa-sort ms-1';
        }
      });
    },

    async loadOrders() {
      if (this.state.loading) return;

      this.setLoading(true);

      const params = {
        page: this.state.pagination.page,
        limit: this.state.pagination.limit,
        sort: this.state.sort.field,
        order: this.state.sort.order,
        keyword: this.state.filters.keyword,
        status: this.state.filters.status,
        priority: this.state.filters.priority,
        startDate: this.state.filters.startDate,
        endDate: this.state.filters.endDate
      };

      try {
        const response = await API.get('/orders', params);
        const items = response?.data?.items || [];
        const pagination = response?.data?.pagination || {};
        this.renderTable(items);
        this.updatePagination(pagination);
      } catch (error) {
        console.error('[Orders] load failed', error);
        UI.showAlert('加载订单列表失败，请稍后重试', 'danger');
        this.renderTable([]);
      } finally {
        this.setLoading(false);
      }
    },

    renderTable(items = []) {
      if (!this.tableElement) return;

      this.currentOrders = Array.isArray(items) ? items.slice() : [];

      if (window.Components?.Table) {
        window.Components.Table.render(this.tableElement, this.getTableColumns(), this.currentOrders, {
          emptyText: '暂无符合条件的订单。'
        });
      } else if (this.tableBody) {
        if (!Array.isArray(items) || items.length === 0) {
          this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">暂无符合条件的订单。</td></tr>';
          return;
        }
        this.tableBody.innerHTML = '';
        this.currentOrders.forEach((item) => {
          const row = document.createElement('tr');
          const statusText = Utils.getStatusText(item.status, 'order');
          const statusClass = Utils.getStatusClass(item.status);
          const priority = ORDER_PRIORITIES.find((p) => p.value === item.priority)?.label || item.priority;
          row.innerHTML = `
            <td>${item.order_number}</td>
            <td>${item.customer_wechat || '-'}</td>
            <td>${item.title || '-'}</td>
            <td>${item.type || '-'}</td>
            <td><span class="badge ${statusClass}">${statusText}</span></td>
            <td>${priority}</td>
            <td>${Utils.formatCurrency(item.final_price)}</td>
            <td>${Utils.formatDate(item.deadline, 'YYYY-MM-DD')}</td>
            <td class="text-end" data-label="操作">
              <button class="btn btn-sm btn-outline-primary me-2" data-action="detail" data-id="${item.id}">详情</button>
              <div class="btn-group">
                <button class="btn btn-sm btn-outline-secondary" data-action="edit" data-id="${item.id}">编辑</button>
                <button class="btn btn-sm btn-outline-secondary dropdown-toggle dropdown-toggle-split" data-bs-toggle="dropdown" aria-expanded="false">
                  <span class="visually-hidden">更多操作</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li><a class="dropdown-item" href="#" data-action="status" data-id="${item.id}">更新状态</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item text-danger" href="#" data-action="delete" data-id="${item.id}">删除订单</a></li>
                </ul>
              </div>
            </td>
          `;
          this.tableBody.appendChild(row);
        });
      }
    },

    getTableColumns() {
      if (this.tableColumns) return this.tableColumns;
      this.tableColumns = [
        { key: 'order_number', label: '订单号', fallback: '-' },
        { key: 'customer_wechat', label: '微信号', fallback: '-' },
        { key: 'title', label: '标题', fallback: '-' },
        { key: 'type', label: '类型', fallback: '-' },
        {
          key: 'status',
          label: '状态',
          render: (item) => {
            const statusText = Utils.getStatusText(item.status, 'order');
            const statusClass = Utils.getStatusClass(item.status);
            return `<span class="badge ${statusClass}">${statusText}</span>`;
          }
        },
        {
          key: 'priority',
          label: '优先级',
          render: (item) => ORDER_PRIORITIES.find((p) => p.value === item.priority)?.label || item.priority || '-'
        },
        {
          key: 'final_price',
          label: '金额',
          render: (item) => Utils.formatCurrency(item.final_price)
        },
        {
          key: 'deadline',
          label: '截止时间',
          render: (item) => Utils.formatDate(item.deadline, 'YYYY-MM-DD')
        },
        {
          key: 'actions',
          label: '操作',
          className: 'text-end',
          render: (item) => `
            <button class="btn btn-sm btn-outline-primary me-2" data-action="detail" data-id="${item.id}">详情</button>
            <div class="btn-group">
              <button class="btn btn-sm btn-outline-secondary" data-action="edit" data-id="${item.id}">编辑</button>
              <button class="btn btn-sm btn-outline-secondary dropdown-toggle dropdown-toggle-split" data-bs-toggle="dropdown" aria-expanded="false">
                <span class="visually-hidden">更多操作</span>
              </button>
              <ul class="dropdown-menu dropdown-menu-end">
                <li><a class="dropdown-item" href="#" data-action="status" data-id="${item.id}">更新状态</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item text-danger" href="#" data-action="delete" data-id="${item.id}">删除订单</a></li>
              </ul>
            </div>
          `
        }
      ];
      return this.tableColumns;
    },

    updatePagination(pagination = {}) {
      const limit = pagination.limit || this.state.pagination.limit;
      this.state.pagination.page = pagination.page || 1;
      this.state.pagination.totalPages = pagination.totalPages || 0;
      this.state.pagination.total = pagination.total || 0;
      this.state.pagination.limit = limit;

      if (window.Components?.Pagination) {
        window.Components.Pagination.render({
          container: this.paginationContainer,
          infoElement: this.paginationInfo,
          pagination: {
            page: this.state.pagination.page,
            totalPages: this.state.pagination.totalPages,
            total: this.state.pagination.total,
            limit
          },
          formatInfo: ({ total: totalItems, limit: pageSize }) => `共 ${totalItems} 条记录，每页 ${pageSize} 条`,
          onChange: (targetPage) => this.changePage(targetPage)
        });
      } else if (this.paginationInfo) {
        this.paginationInfo.textContent = `共 ${this.state.pagination.total} 条记录，每页 ${limit} 条`;
      }
    },

    changePage(targetPage) {
      if (targetPage === this.state.pagination.page) return;
      this.state.pagination.page = targetPage;
      this.loadOrders();
    },

    setLoading(isLoading) {
      this.state.loading = isLoading;
      if (!this.tableBody) return;

      if (isLoading) {
        this.tableBody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">正在加载订单数据...</td></tr>';
      }
    },


    /**
     * 调试辅助：填充示例数据
     */
    renderMockData(mockList = []) {
      if (!Array.isArray(mockList) || mockList.length === 0) {
        this.renderTable([]);
        return;
      }

      this.renderTable(mockList.map((item) => ({
        ...item,
        customer: { name: item.customer_name }
      })));
      this.updatePagination({ page: 1, totalPages: 1, total: mockList.length, limit: mockList.length });
    },

    findOrderById(id) {
      if (!this.currentOrders) return null;
      return this.currentOrders.find((item) => String(item.id) === String(id));
    },

    openOrderModal(mode = 'create', order = {}) {
      const modalComponent = window.Components?.Modal;
      if (!modalComponent) {
        console.warn('[Orders] Modal component is not available');
        return;
      }

      const isEdit = mode === 'edit';

      modalComponent.open({
        id: 'orderFormModal',
        title: isEdit ? '编辑订单' : '新建订单',
        size: 'modal-lg',
        body: this.getOrderFormBody(),
        footer: `
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
          <button type="submit" class="btn btn-primary" form="order-form">${isEdit ? '保存' : '创建'}订单</button>
        `,
        onCreate: (element, instance) => {
          this.setupOrderForm(element, instance, { isEdit, order });
        }
      });
    },

    getOrderFormBody() {
      return `
        <form id="order-form">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">客户微信号<span class="text-danger">*</span></label>
              <input type="text" class="form-control" name="customer_wechat" placeholder="客户微信号" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">论文类型<span class="text-danger">*</span></label>
              <input type="text" class="form-control" name="type" placeholder="例如：硕士论文" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">论文标题<span class="text-danger">*</span></label>
              <input type="text" class="form-control" name="title" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">字数要求</label>
              <input type="number" class="form-control" name="word_count" min="0">
            </div>
            <div class="col-md-4">
              <label class="form-label">报价（¥）<span class="text-danger">*</span></label>
              <input type="number" class="form-control" name="quoted_price" min="0" step="0.01" required>
            </div>
            <div class="col-md-4">
              <label class="form-label">优惠（¥）</label>
              <input type="number" class="form-control" name="discount_amount" min="0" step="0.01" value="0">
            </div>
            <div class="col-md-4">
              <label class="form-label">最终价格（¥）<span class="text-danger">*</span></label>
              <input type="number" class="form-control" name="final_price" min="0" step="0.01" required value="0">
            </div>
            <div class="col-md-6">
              <label class="form-label">截止时间<span class="text-danger">*</span></label>
              <input type="datetime-local" class="form-control" name="deadline" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">优先级</label>
              <select class="form-select" name="priority">
                ${ORDER_PRIORITIES.map((p) => `<option value="${p.value}">${p.label}</option>`).join('')}
              </select>
            </div>
            <div class="col-12">
              <label class="form-label">详细要求</label>
              <textarea class="form-control" name="requirements" rows="3"></textarea>
            </div>
            <div class="col-12">
              <label class="form-label">备注</label>
              <textarea class="form-control" name="special_notes" rows="2"></textarea>
            </div>
          </div>
        </form>
      `;
    },

    setupOrderForm(modalElement, modalInstance, { isEdit, order }) {
      const form = modalElement.querySelector('#order-form');
      if (!form) return;

      if (isEdit && order) {
        form.elements.customer_wechat.value = order.customer_wechat || '';
        form.elements.type.value = order.type || '';
        form.elements.title.value = order.title || '';
        form.elements.word_count.value = order.word_count ?? '';
        form.elements.quoted_price.value = order.quoted_price ?? 0;
        form.elements.discount_amount.value = order.discount_amount ?? 0;
        form.elements.final_price.value = order.final_price ?? 0;
        form.elements.deadline.value = order.deadline ? Orders.toLocalDateTime(order.deadline) : '';
        form.elements.priority.value = order.priority || 'medium';
        form.elements.requirements.value = order.requirements || '';
        form.elements.special_notes.value = order.special_notes || '';
      } else {
        form.elements.priority.value = form.elements.priority.value || 'medium';
        form.elements.discount_amount.value = form.elements.discount_amount.value || '0';
        form.elements.final_price.value = form.elements.final_price.value || '0';
      }

      const quotedInput = form.elements.quoted_price;
      const discountInput = form.elements.discount_amount;
      const finalInput = form.elements.final_price;

      const syncFinalPrice = () => {
        const quoted = parseFloat(quotedInput?.value) || 0;
        const discount = parseFloat(discountInput?.value) || 0;
        if (!finalInput) return;
        if (!isEdit || !finalInput.dataset.touched) {
          finalInput.value = Math.max(0, quoted - discount).toFixed(2);
        }
      };

      quotedInput?.addEventListener('input', syncFinalPrice);
      discountInput?.addEventListener('input', syncFinalPrice);
      finalInput?.addEventListener('input', () => {
        finalInput.dataset.touched = 'true';
      });

      if (!isEdit) {
        syncFinalPrice();
      }

      const submitBtn = modalElement.querySelector('[type="submit"][form="order-form"]');

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const payload = Object.fromEntries(new FormData(form).entries());
        const validator = window.Components?.FormValidator;
        const validation = validator ? validator.validate(payload, this.getOrderValidationRules()) : { valid: true };
        if (!validation.valid) {
          UI.showAlert(validation.message, 'warning');
          return;
        }

        if (submitBtn) submitBtn.disabled = true;

        try {
          if (isEdit) {
            await API.put(`/orders/${order.id}`, payload);
            UI.showAlert('订单更新成功', 'success');
          } else {
            await API.post('/orders', payload);
            UI.showAlert('订单创建成功', 'success');
          }
          modalInstance.hide();
          this.loadOrders();
        } catch (error) {
          console.error('[Orders] save order failed', error);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    },

    getOrderValidationRules() {
      return {
        customer_wechat: [{ type: 'required', message: '请输入客户微信号' }],
        title: [{ type: 'trimmed', message: '请输入论文标题' }],
        type: [{ type: 'trimmed', message: '请输入论文类型' }],
        quoted_price: [{ type: 'number', min: 0, message: '报价需为非负数' }],
        discount_amount: [{ type: 'number', min: 0, optional: true, message: '优惠金额不能为负' }],
        final_price: [{ type: 'number', min: 0, message: '最终价格需为非负数' }],
        deadline: [{ type: 'required', message: '请设置截止时间' }]
      };
    },


    async openDetailDrawer(id) {
      try {
        const response = await API.get(`/orders/${id}`);
        const order = response?.data;
        if (!order) {
          UI.showAlert('未获取到订单详情', 'warning');
          return;
        }
        this.renderDetailDrawer(order);
      } catch (error) {
        console.error('[Orders] load order detail failed', error);
      }
    },

    renderDetailDrawer(order) {
      const drawerId = 'orderDetailDrawer';
      const existingDrawer = document.getElementById(drawerId);
      if (existingDrawer) {
        existingDrawer.remove();
      }

      const timeline = this.buildTimeline(order);
      const expenses = order.expenses || [];
      const logs = order.logs || [];
      const files = order.files || [];

      const drawerHtml = `
        <div class="offcanvas offcanvas-end" tabindex="-1" id="${drawerId}">
          <div class="offcanvas-header">
            <div>
              <h5 class="offcanvas-title">订单详情：${order.order_number}</h5>
              <small class="text-muted">微信号：${order.customer_wechat || '-'} / 状态：${Utils.getStatusText(order.status)}</small>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="offcanvas"></button>
          </div>
          <div class="offcanvas-body">
            <div class="mb-4">
              <h6 class="text-primary">订单信息</h6>
              <table class="table table-sm">
                <tbody>
                  <tr><td>论文标题</td><td>${order.title || '-'}</td></tr>
                  <tr><td>论文类型</td><td>${order.type || '-'}</td></tr>
                  <tr><td>字数要求</td><td>${order.word_count || '-'}</td></tr>
                  <tr><td>报价 / 最终价</td><td>${Utils.formatCurrency(order.quoted_price)} / ${Utils.formatCurrency(order.final_price)}</td></tr>
                  <tr><td>截止时间</td><td>${Utils.formatDate(order.deadline)}</td></tr>
                  <tr><td>优先级</td><td>${ORDER_PRIORITIES.find((p) => p.value === order.priority)?.label || '-'}</td></tr>
                  <tr><td>创建时间</td><td>${Utils.formatDate(order.created_at)}</td></tr>
                  <tr><td>更新时间</td><td>${Utils.formatDate(order.updated_at)}</td></tr>
                </tbody>
              </table>
            </div>

            <div class="mb-4">
              <h6 class="text-primary">状态时间线</h6>
              <ul class="timeline list-unstyled">
                ${timeline}
              </ul>
            </div>

            <div class="mb-4">
              <h6 class="text-primary">财务概览</h6>
              <table class="table table-sm">
                <tbody>
                  <tr><td>已收金额</td><td>${Utils.formatCurrency(order.total_paid)}</td></tr>
                  <tr><td>总成本</td><td>${Utils.formatCurrency(order.total_cost)}</td></tr>
                  <tr><td>利润 / 利润率</td><td>${Utils.formatCurrency(order.profit)} / ${order.profit_rate ? `${order.profit_rate.toFixed(2)}%` : '-'}</td></tr>
                </tbody>
              </table>
            </div>

            <div class="mb-4">
              <h6 class="text-primary">支出记录 (${expenses.length})</h6>
              ${expenses.length ? `
                <div class="list-group mb-3">
                  ${expenses.map((expense) => `
                    <div class="list-group-item">
                      <div class="d-flex justify-content-between">
                        <strong>${Utils.formatCurrency(expense.amount)}</strong>
                        <span class="text-muted">${Utils.formatDate(expense.expense_date)}</span>
                      </div>
                      <div>${expense.description || '-'}</div>
                      <div class="text-muted">类型：${expense.expense_type || '-'} / 状态：${Utils.getStatusText(expense.status, 'expense')}</div>
                    </div>`).join('')}
                </div>
              ` : '<div class="text-muted">暂无支出记录</div>'}
            </div>

            <div class="mb-4">
              <h6 class="text-primary">操作日志 (${logs.length})</h6>
              ${logs.length ? `
                <ul class="list-group mb-3">
                  ${logs.map((log) => `
                    <li class="list-group-item">
                      <div class="d-flex justify-content-between">
                        <span>${log.description || log.action || '日志'}</span>
                        <small class="text-muted">${Utils.formatDate(log.created_at)}</small>
                      </div>
                      <small class="text-muted">操作人：${log.operator || '-'} / IP：${log.ip_address || '-'}</small>
                    </li>`).join('')}
                </ul>
              ` : '<div class="text-muted">暂无操作日志</div>'}
            </div>

            <div class="mb-4">
              <h6 class="text-primary">关联文件 (${files.length})</h6>
              ${files.length ? `
                <div class="list-group">
                  ${files.map((file) => `
                    <a class="list-group-item list-group-item-action" href="/uploads/${file.filename}" target="_blank">
                      <div class="d-flex justify-content-between">
                        <span>${file.original_name || file.filename}</span>
                        <small class="text-muted">${Utils.formatDate(file.created_at)}</small>
                      </div>
                      <small class="text-muted">${Utils.formatFileSize(file.file_size || 0)}</small>
                    </a>`).join('')}
                </div>
              ` : '<div class="text-muted">暂无关联文件</div>'}
            </div>
          </div>
        </div>
      `;

      this.modalContainer.insertAdjacentHTML('beforeend', drawerHtml);
      const drawerElement = document.getElementById(drawerId);
      const offcanvas = new bootstrap.Offcanvas(drawerElement);
      drawerElement.addEventListener('hidden.bs.offcanvas', () => {
        drawerElement.remove();
      });
      offcanvas.show();
    },

    buildTimeline(order) {
      const timeline = [];
      const addItem = (label, time) => {
        if (time) {
          timeline.push(`<li class="mb-2"><strong>${label}</strong><br><small class="text-muted">${Utils.formatDate(time)}</small></li>`);
        }
      };
      addItem('创建', order.created_at);
      addItem('开始', order.started_at);
      addItem('完成', order.completed_at);
      addItem('交付', order.delivered_at);
      return timeline.length ? timeline.join('') : '<li class="text-muted">暂无时间线记录</li>';
    },

    openStatusModal(order) {
      const modalComponent = window.Components?.Modal;
      if (!modalComponent) {
        console.warn('[Orders] Modal component is not available');
        return;
      }

      modalComponent.open({
        id: 'orderStatusModal',
        title: '更新订单状态',
        body: `
          <form id="order-status-form">
            <div class="mb-3">
              <label class="form-label">当前订单：${order.order_number}</label>
              <select class="form-select" name="status" required>
                ${ORDER_STATUSES.map((status) => `<option value="${status.value}" ${status.value === order.status ? 'selected' : ''}>${status.label}</option>`).join('')}
              </select>
            </div>
          </form>
        `,
        footer: `
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
          <button type="submit" class="btn btn-primary" form="order-status-form">更新状态</button>
        `,
        onCreate: (element, instance) => {
          const form = element.querySelector('#order-status-form');
          const submitBtn = element.querySelector('[type="submit"][form="order-status-form"]');
          if (!form) return;

          form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const newStatus = form.elements.status.value;
            if (!newStatus) {
              UI.showAlert('请选择目标状态', 'warning');
              return;
            }

            if (submitBtn) submitBtn.disabled = true;

            try {
              await API.patch(`/orders/${order.id}/status`, { status: newStatus });
              UI.showAlert('订单状态已更新', 'success');
              instance.hide();
              this.loadOrders();
            } catch (error) {
              console.error('[Orders] update status failed', error);
            } finally {
              if (submitBtn) submitBtn.disabled = false;
            }
          });
        }
      });
    },

    confirmDeleteOrder(order) {
      const modalComponent = window.Components?.Modal;
      if (!modalComponent) {
        console.warn('[Orders] Modal component is not available');
        return;
      }

      modalComponent.open({
        id: 'orderDeleteModal',
        title: '确认删除订单',
        body: `
          <div class="alert alert-warning">
            <i class="fas fa-exclamation-triangle me-2"></i>
            确定要删除订单 <strong>${order.order_number}</strong> 吗？
          </div>
          <div class="mb-3">
            <div><strong>标题：</strong>${order.title || '-'}</div>
            <div><strong>微信号：</strong>${order.customer_wechat || '-'}</div>
            <div><strong>金额：</strong>${Utils.formatCurrency(order.final_price)}</div>
          </div>
          <div class="alert alert-danger">
            <small><i class="fas fa-info-circle me-1"></i>此操作将删除订单及其所有相关数据，包括支出记录、文件附件等，且无法恢复。</small>
          </div>
        `,
        footer: `
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
          <button type="button" class="btn btn-danger" id="confirm-delete-btn">确认删除</button>
        `,
        onCreate: (element, instance) => {
          const confirmBtn = element.querySelector('#confirm-delete-btn');
          if (!confirmBtn) return;

          confirmBtn.addEventListener('click', async () => {
            confirmBtn.disabled = true;
            confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>删除中...';

            try {
              await API.delete(`/orders/${order.id}`);
              UI.showAlert('订单删除成功', 'success');
              instance.hide();
              this.loadOrders();
            } catch (error) {
              console.error('[Orders] delete order failed', error);
              UI.showAlert('删除订单失败：' + (error.message || '未知错误'), 'danger');
              confirmBtn.disabled = false;
              confirmBtn.innerHTML = '确认删除';
            }
          });
        }
      });
    },

    toLocalDateTime(dateStr) {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      const offset = date.getTimezoneOffset();
      const localDate = new Date(date.getTime() - (offset * 60000));
      return localDate.toISOString().slice(0, 16);
    },

    openBatchParseModal() {
      if (!this.batchParseModal) return;

      this.parsedOrders = [];
      this.updateParsedCount(0);
      this.renderParsedPreview([]);

      if (this.batchParseTextarea) this.batchParseTextarea.value = '';
      if (this.batchParseSubmitBtn) this.batchParseSubmitBtn.disabled = true;

      this.bindBatchParseEvents();
      const modal = new bootstrap.Modal(this.batchParseModal);
      modal.show();
    },

    bindBatchParseEvents() {
      if (this.batchParseParseBtn) {
        this.batchParseParseBtn.removeEventListener('click', this.handleBatchParse);
        this.batchParseParseBtn.addEventListener('click', () => this.handleBatchParse());
      }

      if (this.batchParseClearBtn) {
        this.batchParseClearBtn.removeEventListener('click', this.handleBatchClear);
        this.batchParseClearBtn.addEventListener('click', () => this.handleBatchClear());
      }

      if (this.batchParseSubmitBtn) {
        this.batchParseSubmitBtn.removeEventListener('click', this.handleBatchSubmit);
        this.batchParseSubmitBtn.addEventListener('click', () => this.handleBatchSubmit());
      }
    },

    handleBatchParse() {
      const text = this.batchParseTextarea?.value?.trim();
      if (!text) {
        UI.showAlert('请输入订单信息', 'warning');
        return;
      }

      try {
        const parsedOrders = this.parseOrderText(text);
        this.parsedOrders = parsedOrders;
        this.updateParsedCount(parsedOrders.length);
        this.renderParsedPreview(parsedOrders);

        if (this.batchParseSubmitBtn) {
          this.batchParseSubmitBtn.disabled = parsedOrders.length === 0;
        }

        if (parsedOrders.length > 0) {
          UI.showAlert(`成功解析 ${parsedOrders.length} 条订单`, 'success');
        } else {
          UI.showAlert('未能解析出有效订单，请检查格式', 'warning');
        }
      } catch (error) {
        console.error('[Orders] parse failed', error);
        UI.showAlert('解析失败，请检查输入格式', 'error');
      }
    },

    handleBatchClear() {
      if (this.batchParseTextarea) this.batchParseTextarea.value = '';
      this.parsedOrders = [];
      this.updateParsedCount(0);
      this.renderParsedPreview([]);
      if (this.batchParseSubmitBtn) this.batchParseSubmitBtn.disabled = true;
    },

    async handleBatchSubmit() {
      if (!this.parsedOrders || this.parsedOrders.length === 0) {
        UI.showAlert('没有可提交的订单', 'warning');
        return;
      }

      if (this.batchParseSubmitBtn) this.batchParseSubmitBtn.disabled = true;

      try {
        UI.showAlert('正在创建订单...', 'info');

        const response = await API.post('/orders/batch', {
          orders: this.parsedOrders
        });

        if (response?.data) {
          const successCount = response.data.successCount || 0;
          const errorCount = response.data.errorCount || 0;

          if (successCount > 0) {
            UI.showAlert(`成功创建 ${successCount} 条订单${errorCount > 0 ? `，${errorCount} 条失败` : ''}`, 'success');
            const modal = bootstrap.Modal.getInstance(this.batchParseModal);
            if (modal) modal.hide();
            this.loadOrders();
          } else {
            UI.showAlert('批量创建订单失败', 'error');
          }
        } else {
          UI.showAlert('批量创建订单失败', 'error');
        }
      } catch (error) {
        console.error('[Orders] batch create failed', error);
        UI.showAlert('批量创建订单失败：' + (error.message || '未知错误'), 'error');
      } finally {
        if (this.batchParseSubmitBtn) this.batchParseSubmitBtn.disabled = false;
      }
    },



    parseOrderText(text) {
      const orders = [];
      const sections = text.split(/\n\s*\n/).filter(section => section.trim());

      for (const section of sections) {
        const order = this.parseSingleOrder(section);
        if (order && order.title) {
          orders.push(order);
        }
      }

      return orders;
    },

    parseSingleOrder(text) {
      const order = {
        customer_wechat: '',
        title: '',
        type: '毕业论文',
        word_count: 0,
        quoted_price: 0,
        discount: 0,
        final_price: 0,
        deadline: '',
        priority: 'medium',
        notes: '',
        status: 'pending'
      };

      const patterns = {
        微信号: /(?:微信号|微信|wechat)[:：]\s*([^\n,，]+)/i,
        标题: /(?:论文标题|标题|题目|主题)[:：]\s*([^\n,，]+)/i,
        类型: /(?:论文类型|类型|种类)[:：]\s*([^\n,，]+)/i,
        字数: /(?:字数|字符数|总字数)[:：]\s*([0-9]+)/i,
        报价: /(?:报价|价格|费用|金额)[:：]\s*([0-9.]+)/i,
        优惠: /(?:优惠|折扣|优惠金额)[:：]\s*([0-9.]+)/i,
        截止时间: /(?:截止时间|截止日期|截止|期限|交付时间)[:：]\s*([^\n,，]+)/i,
        优先级: /(?:优先级|级别)[:：]\s*([^\n,，]+)/i,
        备注: /(?:备注|说明|注意|要求)[:：]\s*([^\n]+)/i
      };

      const commaPatterns = {
        微信号: /(?:微信号|微信|wechat)[:：]\s*([^,，]+)/i,
        标题: /(?:论文标题|标题|题目|主题)[:：]\s*([^,，]+)/i,
        类型: /(?:论文类型|类型|种类)[:：]\s*([^,，]+)/i,
        字数: /(?:字数|字符数|总字数)[:：]\s*([0-9]+)/i,
        报价: /(?:报价|价格|费用|金额)[:：]\s*([0-9.]+)/i,
        优惠: /(?:优惠|折扣|优惠金额)[:：]\s*([0-9.]+)/i,
        截止时间: /(?:截止时间|截止日期|截止|期限|交付时间)[:：]\s*([^,，]+)/i,
        优先级: /(?:优先级|级别)[:：]\s*([^,，]+)/i
      };

      const useCommaPattern = text.includes(',') || text.includes('，');
      const currentPatterns = useCommaPattern ? commaPatterns : patterns;

      for (const [key, pattern] of Object.entries(currentPatterns)) {
        const match = text.match(pattern);
        if (match) {
          const value = match[1].trim();

          switch (key) {
            case '微信号':
              order.customer_wechat = value;
              break;
            case '标题':
              order.title = value;
              break;
            case '类型':
              order.type = value;
              break;
            case '字数':
              order.word_count = parseInt(value) || 0;
              break;
            case '报价':
              order.quoted_price = parseFloat(value) || 0;
              break;
            case '优惠':
              order.discount = parseFloat(value) || 0;
              break;
            case '截止时间':
              order.deadline = this.parseDeadline(value);
              break;
            case '优先级':
              order.priority = this.mapPriority(value);
              break;
            case '备注':
              order.notes = value;
              break;
          }
        }
      }

      order.final_price = Math.max(0, order.quoted_price - order.discount);

      return order;
    },

    parseDeadline(dateStr) {
      if (!dateStr) return '';

      const now = new Date();
      const currentYear = now.getFullYear();

      const patterns = [
        /^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?$/,
        /^(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?$/,
        /^(\d{1,2})月(\d{1,2})日?(?:\s+(\d{1,2}):(\d{1,2}))?$/,
        /^(\d{4})年(\d{1,2})月(\d{1,2})日?(?:\s+(\d{1,2}):(\d{1,2}))?$/
      ];

      for (const pattern of patterns) {
        const match = dateStr.match(pattern);
        if (match) {
          let year, month, day, hour = 23, minute = 59;

          if (pattern.source.includes('年')) {
            [, year, month, day, hour, minute] = match;
          } else if (pattern.source.includes('月')) {
            [, month, day, hour, minute] = match;
            year = currentYear;
          } else if (match[1].length === 4) {
            [, year, month, day, hour, minute] = match;
          } else {
            [, month, day, hour, minute] = match;
            year = currentYear;
          }

          month = parseInt(month);
          day = parseInt(day);
          hour = hour ? parseInt(hour) : 23;
          minute = minute ? parseInt(minute) : 59;

          if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
            const deadline = new Date(year, month - 1, day, hour, minute);
            return deadline.toISOString();
          }
        }
      }

      return '';
    },

    mapPriority(priorityStr) {
      const priorityMap = {
        '低': 'low',
        '中': 'medium',
        '高': 'high',
        '紧急': 'urgent',
        'low': 'low',
        'medium': 'medium',
        'high': 'high',
        'urgent': 'urgent'
      };

      return priorityMap[priorityStr] || 'medium';
    },

    updateParsedCount(count) {
      if (this.parsedCount) {
        this.parsedCount.textContent = `${count} 条订单`;
        this.parsedCount.className = count > 0 ? 'badge bg-success' : 'badge bg-secondary';
      }
    },

    renderParsedPreview(orders) {
      if (!this.batchParsePreview) return;

      if (!orders || orders.length === 0) {
        this.batchParsePreview.innerHTML = `
          <div class="text-center text-muted py-4">
            <i class="fas fa-info-circle fa-2x mb-2"></i>
            <p class="mb-0">请在左侧输入框中粘贴订单信息，然后点击"开始解析"按钮</p>
          </div>
        `;
        return;
      }

      const html = orders.map((order, index) => `
        <div class="card mb-3 border-start border-success border-3">
          <div class="card-body">
            <div class="row">
              <div class="col-md-8">
                <h6 class="card-title mb-2">
                  <span class="badge bg-primary me-2">${index + 1}</span>
                  ${order.title || '未指定标题'}
                </h6>
                <div class="small text-muted">
                  <div><strong>微信号：</strong>${order.customer_wechat || '未指定'}</div>
                  <div><strong>类型：</strong>${order.type}</div>
                  ${order.word_count > 0 ? `<div><strong>字数：</strong>${order.word_count.toLocaleString()}</div>` : ''}
                  ${order.deadline ? `<div><strong>截止：</strong>${new Date(order.deadline).toLocaleString('zh-CN')}</div>` : ''}
                </div>
              </div>
              <div class="col-md-4 text-end">
                <div class="h5 mb-1 text-success">¥${order.final_price.toFixed(2)}</div>
                ${order.quoted_price !== order.final_price ?
                  `<div class="small text-muted"><s>¥${order.quoted_price.toFixed(2)}</s></div>` : ''}
                <span class="badge bg-${this.getPriorityColor(order.priority)}">${this.getPriorityText(order.priority)}</span>
              </div>
            </div>
            ${order.notes ? `<div class="mt-2 small text-info"><strong>备注：</strong>${order.notes}</div>` : ''}
          </div>
        </div>
      `).join('');

      this.batchParsePreview.innerHTML = html;
    },

    getPriorityColor(priority) {
      const colors = {
        low: 'secondary',
        medium: 'primary',
        high: 'warning',
        urgent: 'danger'
      };
      return colors[priority] || 'primary';
    },

    getPriorityText(priority) {
      const texts = {
        low: '低',
        medium: '中',
        high: '高',
        urgent: '紧急'
      };
      return texts[priority] || '中';
    }
  };

  window.Orders = Orders;
  window.__DEBUG__ = window.__DEBUG__ || {};
  window.__DEBUG__.renderOrdersMock = (list) => {
    Orders.init();
    Orders.renderMockData(list);
  };

  window.showAddOrderModal = () => {
    Orders.init();
    Orders.openOrderModal('create');
  };
})(window, document);
