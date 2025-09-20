/**
 * 文件管理路由
 * @description: 文件上传和管理相关的API路由定义
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const logger = require('../utils/logger');
const responseHelper = require('../utils/response-helper');
const { asyncHandler } = require('../middleware/error-middleware');
const { File } = require('../models');

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.UPLOAD_MAX_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = (process.env.ALLOWED_FILE_TYPES || '.xlsx,.docx,.pdf,.txt,.jpg,.png')
      .split(',').map(type => type.trim());
    const fileExt = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error(`不支持的文件类型: ${fileExt}`), false);
    }
  }
});

/**
 * 上传文件
 * POST /files/upload
 */
router.post('/upload', upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json(responseHelper.error('请选择要上传的文件'));
  }

  const { entityType, entityId, category, description } = req.body;

  const fileData = {
    entity_type: entityType || 'order',
    entity_id: parseInt(entityId) || null,
    filename: req.file.filename,
    original_name: req.file.originalname,
    file_path: req.file.path,
    file_size: req.file.size,
    mime_type: req.file.mimetype,
    category: category || null,
    description: description || null,
    uploaded_by: req.user?.name || 'system'
  };

  const file = await File.create(fileData, {
    ip: req.ip
  });

  logger.file('upload', file.original_name, file.uploaded_by);
  res.status(201).json(responseHelper.created(file, '文件上传成功'));
}));

/**
 * 获取文件列表
 * GET /files
 */
router.get('/', asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    entityType = '',
    entityId = '',
    fileType = '',
    status = 'completed'
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const where = { status };

  if (entityType) where.entity_type = entityType;
  if (entityId) where.entity_id = entityId;
  if (fileType) where.file_type = fileType;

  const { count, rows } = await File.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [['created_at', 'DESC']]
  });

  const pagination = {
    page: parseInt(page),
    limit: parseInt(limit),
    total: count,
    totalPages: Math.ceil(count / parseInt(limit))
  };

  res.json(responseHelper.paginated(rows, pagination));
}));

/**
 * 删除文件
 * DELETE /files/:id
 */
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const file = await File.findByPk(id);
  if (!file) {
    return res.status(404).json(responseHelper.notFound('文件不存在'));
  }

  if (!file.canBeDeleted()) {
    return res.status(400).json(responseHelper.error('文件当前状态不允许删除'));
  }

  await file.destroy();

  logger.file('delete', file.original_name, req.user?.name || 'system');
  res.json(responseHelper.success(null, '文件删除成功'));
}));

module.exports = router;