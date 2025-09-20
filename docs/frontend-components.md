# 前端公共组件说明

该文档记录 `public/static/js/components/` 目录下的通用组件 API、参数与使用示例，便于在各业务模块重复利用。

## Table（table.js）

### `Components.Table.render(tableElement, columns, rows, options)`
- `tableElement`：目标 `<table>` 节点，要求已包含 `<tbody>`。
- `columns`：列配置数组，常用字段：
  - `key`：从 `row` 中读取的键，支持 `a.b` 访问嵌套字段。
  - `label`：列标题文本；在移动端卡片展示时写入 `data-label`。
  - `render(row, index)`：自定义单元格内容，返回 HTML 字符串。
  - `className`：附加到 `<td>` 的类名。
  - `attributes`：对象形式添加额外属性。
  - `fallback`：当值为空时的默认文本。
- `rows`：渲染的数据数组。
- `options`（可选）：
  - `emptyText`：无数据时显示的占位文本。
  - `rowClassName(row, index)`：返回自定义 `<tr>` 类。
  - `rowAttributes(row, index)`：返回附加属性对象。
  - `onRowClick(row)`：为每行绑定点击回调。

**示例（订单列表）：**
```javascript
Components.Table.render(tableEl, [
  { key: 'order_number', label: '订单号', fallback: '-' },
  { key: 'customer.name', label: '客户', fallback: '-' },
  {
    key: 'status',
    label: '状态',
    render: (row) => `<span class="badge ${Utils.getStatusClass(row.status)}">${Utils.getStatusText(row.status)}</span>`
  }
], data, { emptyText: '暂无订单' });
```

## Pagination（pagination.js）

### `Components.Pagination.render(options)`
- `container`：分页 `<nav>` 容器。
- `infoElement`：显示汇总信息的元素，可选。
- `pagination`：`{ page, totalPages, total, limit }`。
- `onChange(targetPage)`：页码切换回调。
- `visibleCount`：可视页码数量，默认 5。
- `formatInfo(meta)`：自定义汇总信息文案。

渲染后内部会处理上一页/下一页禁用逻辑，并根据 `visibleCount` 生成页码按钮。

## Modal（modal.js）

### `Components.Modal.open(config)`
- `id`：模态框 DOM ID（可选，不填则自动生成）。
- `title` / `body` / `footer`：基础结构 HTML 字符串。
- `content`：若直接提供完整内容，可忽略 `title`/`body`/`footer`。
- `size`：Bootstrap 尺寸类，例如 `modal-lg`。
- `centered` / `scrollable`：是否居中、可滚动。
- `dialogClass` / `contentClass`：额外类名。
- `closeButton`：是否显示右上角关闭按钮，默认 `true`。
- `removeOnHidden`：关闭后是否移除 DOM，默认 `true`。
- `modalOptions`：透传至 `new bootstrap.Modal()` 的配置（如 `backdrop`）。
- 生命周期回调：`onCreate(element, instance)`、`onShown`、`onHide`、`onHidden`。

返回值包含 `element`、`instance`，以及 `close() / setBody() / setFooter() / setTitle()` 等辅助方法。

**示例（订单表单）：**
```javascript
Components.Modal.open({
  id: 'orderFormModal',
  title: '新建订单',
  body: '<form id="order-form">...</form>',
  footer: '<button type="submit" form="order-form" class="btn btn-primary">提交</button>',
  onCreate: (el, modal) => {
    const form = el.querySelector('#order-form');
    form.addEventListener('submit', async (evt) => {
      evt.preventDefault();
      await saveOrder(new FormData(form));
      modal.hide();
    });
  }
});
```

## FormValidator（form-validator.js）

### `Components.FormValidator.validate(payload, rules)`
返回 `{ valid, field, message }`。当 `valid=false` 时，`field` 与 `message` 描述首个未通过的校验。

支持的规则类型：
- `'required'`：必填。
- `'trimmed'`：去除空白后必填。
- `'number'`：数值，支持 `min`/`max`。
- `'integer'`：整数，支持 `min`/`max`。
- `'pattern'`：正则匹配，可传 `pattern` 或 `value`。
- `'custom'`：自定义函数 `validator(value, payload)`，返回 `true`/`undefined` 表示通过，返回字符串作为错误信息。

规则也可以直接传入函数 `(value, payload) => '错误信息'`。

**示例：**
```javascript
const result = Components.FormValidator.validate(payload, {
  title: [{ type: 'trimmed', message: '请输入标题' }],
  amount: [{ type: 'number', min: 0.01, message: '金额需大于 0' }],
  email: [{
    type: 'pattern',
    optional: true,
    pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
    message: '请输入合法的邮箱地址'
  }]
});
if (!result.valid) UI.showAlert(result.message, 'warning');
```

## Chart（chart.js）

统一管理 Chart.js 实例，避免重复销毁/创建带来的内存泄漏。

### `Components.Chart.render({ key, canvas, config, emptyElement })`
- 自动销毁同 `key` 的旧实例。
- 若数据集为空，则显示 `emptyElement` 并中止渲染。

### `Components.Chart.createLineConfig(options)`
快速生成折线/柱状图配置：
- `labels`、`data`、`label`、`type`、`color`、`backgroundColor`、`tension`。
- `currencyFormatter`：自定义 tooltip 与坐标轴格式化。

### `Components.Chart.createDoughnutConfig({ labels, data, colors, tooltipFormatter })`
返回基础的圆环图配置，可通过 `tooltipFormatter(label, value)` 自定义提示文本。

**示例（财务趋势）：**
```javascript
const config = Components.Chart.createLineConfig({
  labels: trend.map((item) => item.period),
  data: trend.map((item) => Number(item.amount) || 0),
  label: '收入',
  currencyFormatter: Utils.formatCurrency
});
Components.Chart.render({
  key: 'finance-revenue',
  canvas: revenueCanvas,
  config,
  emptyElement: revenueEmptyState
});
```

---

如需新增组件，请保持与以上文档相同的结构编写说明，方便团队快速查阅。
