/**
 * 文件管理数据模型
 * @description: 系统文件附件管理数据模型定义
 */

const { DataTypes } = require('sequelize');
const path = require('path');
const fs = require('fs');

module.exports = (sequelize) => {
  const File = sequelize.define('File', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      comment: '文件ID'
    },

    // 关联信息
    entity_type: {
      type: DataTypes.ENUM('order', 'customer', 'payment', 'expense'),
      allowNull: false,
      comment: '关联实体类型'
    },
    entity_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      comment: '关联实体ID'
    },

    // 文件信息
    filename: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: '文件名',
      validate: {
        notEmpty: {
          msg: '文件名不能为空'
        }
      }
    },
    original_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: '原始文件名'
    },
    file_path: {
      type: DataTypes.STRING(500),
      allowNull: false,
      comment: '文件路径'
    },
    file_size: {
      type: DataTypes.BIGINT,
      allowNull: false,
      comment: '文件大小(字节)',
      validate: {
        min: {
          args: 0,
          msg: '文件大小不能为负数'
        }
      }
    },
    mime_type: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: 'MIME类型'
    },
    file_extension: {
      type: DataTypes.STRING(10),
      allowNull: true,
      comment: '文件扩展名'
    },

    // 分类信息
    file_type: {
      type: DataTypes.ENUM('document', 'image', 'archive', 'other'),
      defaultValue: 'document',
      comment: '文件类型'
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '文件分类'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '文件描述'
    },

    // 状态信息
    status: {
      type: DataTypes.ENUM('uploading', 'completed', 'failed', 'deleted'),
      defaultValue: 'completed',
      comment: '文件状态'
    },
    is_public: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否公开'
    },

    // 操作信息
    uploaded_by: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '上传人'
    },

    // 审计字段
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '更新时间'
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '删除时间（软删除）'
    }
  }, {
    tableName: 'files',
    timestamps: true,
    paranoid: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    indexes: [
      {
        name: 'idx_files_entity',
        fields: ['entity_type', 'entity_id']
      },
      {
        name: 'idx_files_type',
        fields: ['file_type']
      },
      {
        name: 'idx_files_status',
        fields: ['status']
      },
      {
        name: 'idx_files_uploaded_by',
        fields: ['uploaded_by']
      },
      {
        name: 'idx_files_created_at',
        fields: ['created_at']
      }
    ],
    comment: '文件管理表'
  });

  // 定义关联关系
  File.associate = (models) => {
    // 多态关联 - 文件可以属于不同类型的实体
    File.belongsTo(models.Order, {
      foreignKey: 'entity_id',
      constraints: false,
      scope: {
        entity_type: 'order'
      },
      as: 'order'
    });



    File.belongsTo(models.Expense, {
      foreignKey: 'entity_id',
      constraints: false,
      scope: {
        entity_type: 'expense'
      },
      as: 'expense'
    });
  };

  // 钩子函数
  File.beforeCreate(async (file, options) => {
    // 设置文件扩展名
    if (!file.file_extension && file.original_name) {
      file.file_extension = path.extname(file.original_name).toLowerCase();
    }

    // 根据扩展名设置文件类型
    if (!file.file_type) {
      file.file_type = File.getFileTypeByExtension(file.file_extension);
    }

    // 设置MIME类型
    if (!file.mime_type) {
      file.mime_type = File.getMimeTypeByExtension(file.file_extension);
    }
  });

  File.beforeDestroy(async (file, options) => {
    // 删除物理文件
    if (file.file_path && fs.existsSync(file.file_path)) {
      try {
        fs.unlinkSync(file.file_path);
      } catch (error) {
        console.error(`Failed to delete file: ${file.file_path}`, error);
      }
    }
  });

  File.afterCreate(async (file, options) => {
    // 记录文件上传日志
    if (file.entity_type === 'order') {
      await sequelize.models.OrderLog.create({
        order_id: file.entity_id,
        action: 'file_upload',
        operator: file.uploaded_by || 'system',
        description: `上传文件: ${file.original_name}`,
        ip_address: options.ip || '127.0.0.1'
      });
    }
  });

  // 实例方法
  File.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());

    // 格式化文件大小
    values.formatted_size = this.getFormattedSize();

    // 生成访问URL
    values.url = this.getUrl();

    // 格式化时间
    ['created_at', 'updated_at'].forEach(field => {
      if (values[field]) {
        values[field] = new Date(values[field]).getTime();
      }
    });

    return values;
  };

  File.prototype.getFormattedSize = function() {
    const bytes = this.file_size;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];

    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  File.prototype.getUrl = function() {
    // 生成文件访问URL
    if (this.is_public) {
      return `/uploads/${path.basename(this.file_path)}`;
    } else {
      return `/api/v1/files/${this.id}/download`;
    }
  };

  File.prototype.isImage = function() {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    return imageExtensions.includes(this.file_extension?.toLowerCase());
  };

  File.prototype.isDocument = function() {
    const docExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt'];
    return docExtensions.includes(this.file_extension?.toLowerCase());
  };

  File.prototype.canBeDeleted = function() {
    return this.status !== 'uploading';
  };

  // 类方法
  File.findByEntity = function(entityType, entityId, options = {}) {
    return this.findAll({
      where: {
        entity_type: entityType,
        entity_id: entityId
      },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  File.findByType = function(fileType, options = {}) {
    return this.findAll({
      where: { file_type: fileType },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  File.findByStatus = function(status, options = {}) {
    return this.findAll({
      where: { status },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  File.findPublicFiles = function(options = {}) {
    return this.findAll({
      where: { is_public: true, status: 'completed' },
      order: [['created_at', 'DESC']],
      ...options
    });
  };

  File.getStatistics = async function() {
    const stats = await this.findAll({
      attributes: [
        'file_type',
        'entity_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('file_size')), 'total_size'],
        [sequelize.fn('AVG', sequelize.col('file_size')), 'avg_size']
      ],
      where: { status: 'completed' },
      group: ['file_type', 'entity_type']
    });

    return stats;
  };

  File.getTotalSize = async function() {
    const result = await this.findAll({
      attributes: [
        [sequelize.fn('SUM', sequelize.col('file_size')), 'total_size']
      ],
      where: { status: 'completed' }
    });

    return result[0] ? parseInt(result[0].dataValues.total_size) || 0 : 0;
  };

  File.cleanup = async function(daysToKeep = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    // 查找需要清理的文件
    const filesToDelete = await this.findAll({
      where: {
        status: 'failed',
        created_at: {
          [sequelize.Sequelize.Op.lt]: cutoffDate
        }
      }
    });

    let deletedCount = 0;
    for (const file of filesToDelete) {
      try {
        await file.destroy({ force: true });
        deletedCount++;
      } catch (error) {
        console.error(`Failed to cleanup file ${file.id}:`, error);
      }
    }

    return deletedCount;
  };

  // 静态辅助方法
  File.getFileTypeByExtension = function(extension) {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    const documentExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt'];
    const archiveExtensions = ['.zip', '.rar', '.7z', '.tar', '.gz'];

    const ext = extension?.toLowerCase();

    if (imageExtensions.includes(ext)) {
      return 'image';
    } else if (documentExtensions.includes(ext)) {
      return 'document';
    } else if (archiveExtensions.includes(ext)) {
      return 'archive';
    } else {
      return 'other';
    }
  };

  File.getMimeTypeByExtension = function(extension) {
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.txt': 'text/plain',
      '.zip': 'application/zip',
      '.rar': 'application/x-rar-compressed'
    };

    return mimeTypes[extension?.toLowerCase()] || 'application/octet-stream';
  };

  File.getAllowedExtensions = function() {
    return ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt', '.zip', '.rar'];
  };

  File.validateFile = function(filename, size, maxSize = 10 * 1024 * 1024) {
    const extension = path.extname(filename).toLowerCase();
    const allowedExtensions = File.getAllowedExtensions();

    if (!allowedExtensions.includes(extension)) {
      throw new Error(`不支持的文件类型: ${extension}`);
    }

    if (size > maxSize) {
      throw new Error(`文件大小超出限制: ${Math.round(maxSize / 1024 / 1024)}MB`);
    }

    return true;
  };

  return File;
};