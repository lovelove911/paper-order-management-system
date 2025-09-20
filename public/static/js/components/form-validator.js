(function(window) {
  const DEFAULT_MESSAGES = {
    required: '此字段为必填项',
    number: '请输入合法的数字',
    integer: '请输入合法的整数',
    pattern: '输入内容格式不正确'
  };

  const FormValidator = {
    validate(payload = {}, rules = {}) {
      for (const [field, fieldRules] of Object.entries(rules)) {
        if (!Array.isArray(fieldRules) || fieldRules.length === 0) continue;
        const value = payload[field];
        for (const rule of fieldRules) {
          const error = this.applyRule(value, payload, rule, field);
          if (error) {
            return { valid: false, field, message: error };
          }
        }
      }
      return { valid: true, field: '', message: '' };
    },

    applyRule(value, payload, rule, field) {
      if (typeof rule === 'function') {
        const result = rule(value, payload, field);
        if (result === true || result === undefined) return '';
        return typeof result === 'string' ? result : '表单校验未通过';
      }

      const config = typeof rule === 'string' ? { type: rule } : { ...rule };
      const { type, message, optional = false } = config;

      if (!type) return '';

      if (optional && this.isEmpty(value)) {
        return '';
      }

      switch (type) {
        case 'required':
          if (this.isEmpty(value)) {
            return message || DEFAULT_MESSAGES.required;
          }
          break;
        case 'trimmed':
          if (this.isEmpty(value?.trim?.())) {
            return message || DEFAULT_MESSAGES.required;
          }
          break;
        case 'number': {
          const num = this.toNumber(value);
          if (Number.isNaN(num)) {
            return message || DEFAULT_MESSAGES.number;
          }
          if (config.min !== undefined && num < config.min) {
            return message || `数值需不小于 ${config.min}`;
          }
          if (config.max !== undefined && num > config.max) {
            return message || `数值需不大于 ${config.max}`;
          }
          break;
        }
        case 'integer': {
          const intVal = this.toNumber(value);
          if (!Number.isInteger(intVal)) {
            return message || DEFAULT_MESSAGES.integer;
          }
          if (config.min !== undefined && intVal < config.min) {
            return message || `数值需不小于 ${config.min}`;
          }
          if (config.max !== undefined && intVal > config.max) {
            return message || `数值需不大于 ${config.max}`;
          }
          break;
        }
        case 'pattern': {
          const pattern = config.pattern || config.value;
          if (pattern && !this.isEmpty(value)) {
            const regex = pattern instanceof RegExp ? pattern : new RegExp(pattern);
            if (!regex.test(String(value))) {
              return message || DEFAULT_MESSAGES.pattern;
            }
          }
          break;
        }
        case 'custom': {
          if (typeof config.validator === 'function') {
            const result = config.validator(value, payload, field);
            if (result === true || result === undefined) return '';
            return typeof result === 'string' ? result : (message || '表单校验未通过');
          }
          break;
        }
        default:
          break;
      }

      return '';
    },

    isEmpty(value) {
      if (value === null || value === undefined) return true;
      if (typeof value === 'string') return value.trim() === '';
      return false;
    },

    toNumber(value) {
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed === '') return NaN;
        const parsed = Number(trimmed);
        return Number.isNaN(parsed) ? parseFloat(trimmed) : parsed;
      }
      return Number(value);
    }
  };

  window.Components = window.Components || {};
  window.Components.FormValidator = FormValidator;
})(window);
