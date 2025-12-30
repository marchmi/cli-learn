/**
 * CreateCommand - 项目创建命令
 * 
 * 命令格式：
 *   frontend create <project-name> [options]
 *   fc <project-name> [options]
 * 
 * 选项：
 *   --preset <name>           使用预设配置
 *   --default                 使用默认配置
 *   --inline-preset <json>    内联JSON配置
 *   --package-manager <name>  指定包管理器
 *   --git [message]          初始化Git
 *   --no-git                 跳过Git初始化
 *   --force                  强制覆盖目录
 *   --merge                  合并目录
 * 
 * 开发指南：
 * - 实现完整的参数验证
 * - 提供友好的错误提示
 * - 集成进度显示
 * - 支持交互式配置
 */

const path = require('path')
const inquirer = require('inquirer')

// 导入核心模块
const Creator = require('../../core/Creator')
const logger = require('../../utils/logger')
const config = require('../../utils/config')

module.exports = function(program) {
  program
    .command('create <project-name>')
    .description('创建一个新的前端项目')
    .option('-p, --preset <presetName>', '使用预设配置')
    .option('-d, --default', '使用默认配置')
    .option('-i, --inline-preset <json>', '使用内联JSON配置')
    .option('-m, --package-manager <name>', '指定包管理器 (npm/yarn/pnpm)')
    .option('-g, --git [message]', '初始化Git仓库')
    .option('-n, --no-git', '跳过Git初始化')
    .option('-f, --force', '强制覆盖目标目录')
    .option('--merge', '合并目标目录')
    .option('-y, --yes', '跳过所有提示，使用默认配置')
    .action(createProject)
}

/**
 * 创建项目的主函数
 * @param {string} projectName - 项目名称
 * @param {Object} options - 命令行选项
 */
async function createProject(projectName, options) {
  try {
    logger.info(`🚀 开始创建项目: ${projectName}`)

    // 1. 验证项目名称
    validateProjectName(projectName)

    // 2. 解析命令行选项
    const cliOptions = parseCliOptions(options)

    // 3. 确定项目路径
    const context = determineProjectContext(projectName, cliOptions)

    // 4. 初始化提示模块
    const promptModules = await loadPromptModules()

    // 5. 创建Creator实例
    const creator = new Creator(projectName, context, promptModules)

    // 6. 监听Creator事件
    setupCreatorEventListeners(creator)

    // 7. 执行创建流程
    await creator.create(cliOptions)

    // 8. 显示成功信息
    showSuccessMessage(projectName, context, cliOptions)

  } catch (error) {
    logger.error('项目创建失败:', error.message)
    
    // 提供有用的错误建议
    if (error.code === 'EACCES') {
      logger.error('权限不足，请检查目录权限')
    } else if (error.code === 'ENOSPC') {
      logger.error('磁盘空间不足')
    } else if (error.message.includes('Node.js版本')) {
      logger.error('请升级Node.js版本到12.0或更高版本')
    } else {
      logger.error('详细信息:', error.stack)
    }
    
    process.exit(1)
  }
}

/**
 * 验证项目名称
 * @param {string} name - 项目名称
 */
function validateProjectName(name) {
  // 检查名称是否为空
  if (!name || typeof name !== 'string') {
    throw new Error('项目名称不能为空')
  }

  // 检查名称长度
  if (name.length > 214) {
    throw new Error('项目名称过长（最多214个字符）')
  }

  // 检查名称格式（npm包名规范）
  const packageNameRegex = /^[a-z0-9-._~]+$/
  if (!packageNameRegex.test(name)) {
    throw new Error('项目名称只能包含小写字母、数字、点、连字符、下划线和波浪线')
  }

  // 检查保留名称
  const reservedNames = ['node_modules', '.git', '.svn', '.hg']
  if (reservedNames.includes(name.toLowerCase())) {
    throw new Error(`不能使用保留名称: ${name}`)
  }

  // 检查特殊名称
  const nodeCoreModules = ['http', 'https', 'querystring', 'path', 'fs', 'os']
  if (nodeCoreModules.includes(name.toLowerCase())) {
    throw new Error(`不能使用Node.js核心模块名称: ${name}`)
  }
}

/**
 * 解析命令行选项
 * @param {Object} options - 原始选项
 * @returns {Object} 解析后的选项
 */
function parseCliOptions(options) {
  const cliOptions = { ...options }

  // 处理内联预设
  if (options.inlinePreset) {
    try {
      cliOptions.inlinePreset = JSON.parse(options.inlinePreset)
    } catch (error) {
      throw new Error('无效的JSON格式内联预设')
    }
  }

  // 处理包管理器
  if (options.packageManager) {
    const validManagers = ['npm', 'yarn', 'pnpm']
    if (!validManagers.includes(options.packageManager)) {
      throw new Error(`不支持的包管理器: ${options.packageManager}`)
    }
  }

  // 处理Git选项
  if (options.git === false) {
    cliOptions.git = false
  } else if (typeof options.git === 'string') {
    cliOptions.git = options.git
  } else {
    cliOptions.git = true
  }

  return cliOptions
}

/**
 * 确定项目路径
 * @param {string} projectName - 项目名称
 * @param {Object} cliOptions - 命令行选项
 * @returns {string} 项目路径
 */
function determineProjectContext(projectName, cliOptions) {
  const cwd = process.cwd()
  
  // 如果是当前目录
  if (projectName === '.') {
    return cwd
  }
  
  // 如果指定了路径
  if (cliOptions.path) {
    return path.resolve(cwd, cliOptions.path)
  }
  
  // 默认在当前目录下创建
  return path.resolve(cwd, projectName)
}

/**
 * 加载提示模块
 * @returns {Promise<Array>} 提示模块数组
 */
async function loadPromptModules() {
  const modules = [
    require('../../promptModules/vue'),
    require('../../promptModules/react'),
    require('../../promptModules/typescript'),
    require('../../promptModules/babel'),
    require('../../promptModules/eslint'),
    require('../../promptModules/jest'),
    require('../../promptModules/cypress'),
    require('../../promptModules/pwa'),
    require('../../promptModules/css')
  ]
  
  return modules.filter(module => module !== null)
}

/**
 * 设置Creator事件监听器
 * @param {Creator} creator - Creator实例
 */
function setupCreatorEventListeners(creator) {
  creator.on('creation', (event) => {
    switch (event.event) {
      case 'start':
        logger.info('开始创建项目...')
        break
      case 'project-init':
        logger.progress('初始化项目结构')
        break
      case 'deps-install':
        logger.progress('安装依赖包')
        break
      case 'generate-files':
        logger.progress('生成项目文件')
        break
      case 'completion-hooks':
        logger.progress('执行完成钩子')
        break
      case 'git-init':
        logger.progress('初始化Git仓库')
        break
      case 'done':
        logger.success('项目创建完成!')
        break
      case 'error':
        logger.error('创建过程中出现错误')
        break
    }
  })
}

/**
 * 显示成功信息
 * @param {string} projectName - 项目名称
 * @param {string} context - 项目路径
 * @param {Object} cliOptions - 命令行选项
 */
function showSuccessMessage(projectName, context, cliOptions) {
  logger.separator()
  logger.success(`🎉 成功创建项目: ${projectName}`)
  logger.info(`📁 项目路径: ${context}`)
  
  if (context !== process.cwd()) {
    logger.info(`🔄 请运行: cd ${projectName}`)
  }
  
  logger.info('📋 接下来你可以:')
  logger.info(`   1. 查看项目文件`)
  logger.info(`   2. 安装依赖: ${getInstallCommand(cliOptions.packageManager)}`)
  logger.info(`   3. 启动开发服务器: ${getStartCommand(cliOptions.packageManager)}`)
  logger.info(`   4. 构建生产版本: ${getBuildCommand(cliOptions.packageManager)}`)
  
  logger.separator()
}

/**
 * 获取安装命令
 * @param {string} packageManager - 包管理器
 * @returns {string} 安装命令
 */
function getInstallCommand(packageManager) {
  const manager = packageManager || 'npm'
  return manager === 'yarn' ? 'yarn install' : 
         manager === 'pnpm' ? 'pnpm install' : 'npm install'
}

/**
 * 获取启动命令
 * @param {string} packageManager - 包管理器
 * @returns {string} 启动命令
 */
function getStartCommand(packageManager) {
  const manager = packageManager || 'npm'
  return manager === 'yarn' ? 'yarn start' : 
         manager === 'pnpm' ? 'pnpm start' : 'npm start'
}

/**
 * 获取构建命令
 * @param {string} packageManager - 包管理器
 * @returns {string} 构建命令
 */
function getBuildCommand(packageManager) {
  const manager = packageManager || 'npm'
  return manager === 'yarn' ? 'yarn build' : 
         manager === 'pnpm' ? 'pnpm build' : 'npm run build'
}