# 论文订单财务管理系统

> 专为工作室设计的简化订单管理系统，集成订单管理、财务管理、智能解析和提醒功能

## 🚀 项目特色

- **一体化管理**：订单与财务数据深度关联，自动计算利润
- **智能解析**：支持 Excel/Word/PDF/TXT 文件自动解析订单信息
- **实时提醒**：截止日期提醒、应收款提醒、成本预警
- **简洁易用**：单页面设计，响应式界面，操作便捷
- **数据透明**：清晰的收支记录和盈利分析

## 📋 核心功能

### 订单管理
- ✅ 订单录入（手动/文件导入）
- ✅ 状态跟踪（待开始 → 进行中 → 完成 → 交付）
- ✅ 优先级排序和工作量管理
- ✅ 客户信息管理
- ✅ 搜索和筛选功能
- 🔄 高级筛选器（按状态、时间范围、优先级多维度筛选）

### 财务管理
- 💰 收款记录管理（定金/中期款/尾款）
- 💰 支出成本核算
- 💰 利润自动计算
- 💰 财务统计报表
- 💰 应收款管理

### 智能功能
- 🤖 多格式文件解析导入
- 🔔 智能提醒系统
- 📊 数据统计分析
- 📝 操作日志记录

## 🛠 技术架构

### 后端技术栈
- **Node.js** + **Express** - 轻量级高性能服务器
- **MySQL** + **Sequelize ORM** - 可靠的数据存储
- **Multer** - 文件上传处理
- **xlsx** / **mammoth** / **pdf-parse** - 文件解析

### 前端技术栈
- **HTML5** + **CSS3** + **JavaScript** - 原生技术栈
- **Bootstrap 5** - 响应式UI框架
- **Chart.js** - 数据可视化
- **jQuery** - DOM操作简化

### 数据库设计
- **customers** - 客户信息表
- **orders** - 订单主表
- **payments** - 收款记录表
- **expenses** - 支出记录表
- **finance_categories** - 财务分类表
- **order_logs** - 操作日志表

## 🚀 快速开始

### 环境要求
- Node.js >= 14.0.0
- MySQL >= 5.7
- npm >= 6.0.0

### 安装步骤

1. **克隆项目**
```bash
git clone [repository-url]
cd 论文订单管理系统
```

2. **安装依赖**
```bash
npm install
```

3. **配置数据库**
```bash
# 创建MySQL数据库
mysql -u root -p
CREATE DATABASE paper_order_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 复制配置文件
cp server/config/database.example.js server/config/database.js
# 编辑数据库连接配置
```

4. **初始化数据库**
```bash
npm run db:migrate
npm run db:seed
```

5. **启动服务（后端）**
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

6. **启动前端静态页面**
```bash
# 推荐使用 npx serve 启动本地静态站点
npx serve public --listen 5000

# 或者自行配置任意静态资源服务器指向 public 目录
```

7. **访问系统**
- 后端 API：`http://localhost:3000/api/v1`
- 前端 SPA：`http://localhost:5000`

## 📁 项目结构

```
论文订单管理系统/
├── server/                 # 后端代码
│   ├── config/            # 配置文件
│   ├── models/            # 数据模型
│   ├── routes/            # API路由
│   ├── services/          # 业务逻辑
│   ├── middleware/        # 中间件
│   └── app.js            # 服务器入口
├── public/                # 前端静态文件
│   ├── css/              # 样式文件
│   ├── js/               # 脚本文件
│   ├── images/           # 图片资源
│   └── index.html        # 主页面
├── uploads/              # 文件上传目录
├── docs/                 # 项目文档
├── tests/                # 测试文件
├── package.json          # 项目配置
└── README.md            # 项目说明
```

## 📖 文档导航

- [开发契约和规范](./DEVELOPMENT.md)
- [API接口文档](./API.md)
- [数据库设计文档](./DATABASE.md)
- [技术架构文档](./ARCHITECTURE.md)
- [部署运维文档](./DEPLOYMENT.md)
- [更新日志](./CHANGELOG.md)

## 🎯 使用场景

### 适用对象
- 论文代写工作室
- 小型内容创作团队
- 个人工作室管理
- 类似的服务型业务

### 核心优势
- **降低管理成本**：自动化订单处理流程
- **提高工作效率**：智能提醒和状态跟踪
- **财务透明化**：清晰的收支和利润分析
- **数据驱动决策**：详细的业务统计报表

## 🔧 配置说明

### 数据库配置
编辑 `server/config/database.js`:
```javascript
module.exports = {
  host: 'localhost',
  port: 3306,
  username: 'your_username',
  password: 'your_password',
  database: 'paper_order_system'
};
```

### 文件上传配置
编辑 `server/config/upload.js`:
```javascript
module.exports = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['.xlsx', '.docx', '.pdf', '.txt'],
  uploadPath: './uploads/'
};
```

## 🧱 前端构建 / 部署

- 前端 SPA 位于 `public/` 目录，采用原生 JS + Bootstrap，**无需打包流程**。
- 本地调试可执行 `npx serve public --listen 5000`，或挂载至任意静态资源服务器。
- 生产部署时，将 `public/` 目录同步至 CDN/静态站点，同时确保后端 API 地址与 `.env` / `CONFIG.API_BASE` 保持一致。

## 🛡 安全特性

- **数据验证**：前后端双重验证
- **SQL注入防护**：Sequelize ORM防护
- **文件安全**：类型验证、大小限制
- **操作审计**：完整的操作日志记录

## 📊 系统监控

### 性能指标
- 响应时间 < 500ms
- 并发支持 100+ 用户
- 数据库查询优化
- 文件解析成功率 > 95%

### 容量规划
- 订单数据：支持10万+订单
- 文件存储：支持GB级文件存储
- 并发处理：支持多用户同时操作

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 开源协议

本项目采用 MIT 协议，详见 [LICENSE](./LICENSE) 文件。

## 🆘 支持和反馈

- 📧 邮箱：[your-email@example.com]
- 🐛 问题反馈：[GitHub Issues](issues链接)
- 📖 文档问题：[Documentation Issues](docs链接)

## 🔄 版本信息

- **当前版本**：v1.0.0
- **最后更新**：2024-12-XX
- **兼容性**：Node.js 14+, MySQL 5.7+

---

**开发团队** | 专注于提供简洁高效的管理解决方案
