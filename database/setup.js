/**
 * 数据库初始化脚本
 * @description: 自动执行数据库初始化操作
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

// 数据库配置
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  charset: 'utf8mb4'
};

const DB_NAME = process.env.DB_NAME || 'paper_order_system';

/**
 * 执行SQL文件
 */
async function executeSqlFile(connection, filePath) {
  try {
    const sql = await fs.readFile(filePath, 'utf8');

    // 分割SQL语句（处理多个语句）
    const statements = sql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`执行 ${path.basename(filePath)}...`);

    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }

    console.log(`✓ ${path.basename(filePath)} 执行完成`);
  } catch (error) {
    console.error(`✗ 执行 ${path.basename(filePath)} 失败:`, error.message);
    throw error;
  }
}

/**
 * 检查数据库是否存在
 */
async function checkDatabaseExists(connection, dbName) {
  try {
    const [rows] = await connection.execute(
      'SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?',
      [dbName]
    );
    return rows.length > 0;
  } catch (error) {
    console.error('检查数据库失败:', error.message);
    return false;
  }
}

/**
 * 创建数据库
 */
async function createDatabase(connection, dbName) {
  try {
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`
      DEFAULT CHARACTER SET utf8mb4
      DEFAULT COLLATE utf8mb4_unicode_ci`);
    console.log(`✓ 数据库 ${dbName} 创建成功`);
  } catch (error) {
    console.error(`✗ 创建数据库 ${dbName} 失败:`, error.message);
    throw error;
  }
}

/**
 * 检查表是否存在
 */
async function checkTablesExist(connection, dbName) {
  try {
    const [rows] = await connection.execute(
      'SELECT COUNT(*) as count FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?',
      [dbName]
    );
    return rows[0].count > 0;
  } catch (error) {
    console.error('检查表失败:', error.message);
    return false;
  }
}

/**
 * 主初始化函数
 */
async function initializeDatabase() {
  let connection;

  try {
    console.log('🚀 开始初始化论文订单管理系统数据库...\n');

    // 连接MySQL服务器
    console.log('📡 连接数据库服务器...');
    connection = await mysql.createConnection(DB_CONFIG);
    console.log('✓ 数据库连接成功\n');

    // 检查并创建数据库
    const dbExists = await checkDatabaseExists(connection, DB_NAME);
    if (!dbExists) {
      console.log(`📦 创建数据库 ${DB_NAME}...`);
      await createDatabase(connection, DB_NAME);
    } else {
      console.log(`✓ 数据库 ${DB_NAME} 已存在`);
    }

    // 切换到目标数据库
    await connection.execute(`USE \`${DB_NAME}\``);
    console.log(`✓ 切换到数据库 ${DB_NAME}\n`);

    // 检查是否已有表结构
    const tablesExist = await checkTablesExist(connection, DB_NAME);
    if (tablesExist) {
      console.log('⚠️  数据库中已存在表结构');

      // 询问是否继续（在实际环境中可能需要手动确认）
      const forceInit = process.argv.includes('--force');
      if (!forceInit) {
        console.log('如需强制重新初始化，请使用 --force 参数');
        return;
      }

      console.log('🔄 强制重新初始化...\n');
    }

    // 设置时区
    await connection.execute("SET time_zone = '+08:00'");

    // 执行SQL文件
    const sqlFiles = [
      path.join(__dirname, 'tables.sql'),
      path.join(__dirname, 'indexes.sql'),
      path.join(__dirname, 'seed.sql')
    ];

    for (const sqlFile of sqlFiles) {
      await executeSqlFile(connection, sqlFile);
    }

    console.log('\n✅ 数据库初始化完成！');
    console.log(`📊 数据库名称: ${DB_NAME}`);
    console.log(`🏠 服务器地址: ${DB_CONFIG.host}:${DB_CONFIG.port}`);

    // 显示统计信息
    await showDatabaseStats(connection);

  } catch (error) {
    console.error('\n❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 数据库连接已关闭');
    }
  }
}

/**
 * 显示数据库统计信息
 */
async function showDatabaseStats(connection) {
  try {
    console.log('\n📈 数据库统计信息:');

    const tables = ['customers', 'orders', 'payments', 'expenses', 'finance_categories', 'order_logs', 'files'];

    for (const table of tables) {
      const [rows] = await connection.execute(`SELECT COUNT(*) as count FROM \`${table}\``);
      console.log(`   ${table}: ${rows[0].count} 条记录`);
    }
  } catch (error) {
    console.log('无法获取统计信息:', error.message);
  }
}

/**
 * 重置数据库
 */
async function resetDatabase() {
  let connection;

  try {
    console.log('🔄 重置数据库...');

    connection = await mysql.createConnection(DB_CONFIG);

    // 删除数据库
    await connection.execute(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);
    console.log(`✓ 数据库 ${DB_NAME} 已删除`);

    // 重新初始化
    await connection.end();
    await initializeDatabase();

  } catch (error) {
    console.error('重置数据库失败:', error.message);
    process.exit(1);
  }
}

// 命令行参数处理
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--reset')) {
    resetDatabase();
  } else {
    initializeDatabase();
  }
}

module.exports = {
  initializeDatabase,
  resetDatabase
};