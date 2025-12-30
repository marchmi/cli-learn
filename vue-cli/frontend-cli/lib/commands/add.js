/**
 * AddCommand - 添加插件/依赖命令
 * 
 * 命令格式：
 *   frontend add <plugin-name> [options]
 *   fa <plugin-name> [options]
 * 
 * 选项：
 *   --dev         安装为开发依赖
 *   --force       强制重新安装
 *   --package-manager <name> 指定包管理器
 */

const path = require('path')
const inquirer = require('inquirer')
const chalk = require('chalk')
const ora = require('ora')

const logger = require('../utils/logger')
const PackageManager = require('../utils/PackageManager')
const PluginAPI = require('../core/PluginAPI')

module.exports = function(program) {
  program
    .command('add <plugin-name>')
    .description('添加插件到项目')
    .option('-d, --dev', '安装为开发依赖')
    .option('-f, --force', '强制重新安装')
    .option('-m, --package-manager <name>', '指定包管理器')
    .action(addPlugin)
}

/**
 * 添加插件
 * @param {string} pluginName - 插件名称
 * @param {Object} options - 命令行选项
 */
async function addPlugin(pluginName, options) {
  try {
    logger.info(`📦 正在添加插件: ${chalk.cyan(pluginName)}`)

    // 验证插件名称
    validatePluginName(pluginName)

    // 获取项目上下文
    const context = process.cwd()

    // 检查是否在有效的项目目录中
    const packageJsonPath = path.join(context, 'package.json')
    if (!require('fs').existsSync(packageJsonPath)) {
      throw new Error('当前目录不是一个有效的项目目录')
    }

    // 读取package.json
    const packageJson = require(packageJsonPath)

    // 确定包管理器
    const packageManagerName = options.packageManager || packageJson.packageManager || 'npm'
    const packageManager = new PackageManager({
      packageManager: packageManagerName,
      context: context
    })

    // 显示加载动画
    const spinner = ora('正在安装插件...').start()

    // 安装插件
    const isDev = options.dev
    const installOptions = { force: options.force }

    await packageManager.add(pluginName, isDev, installOptions)

    spinner.succeed('插件安装成功!')

    // 获取插件信息
    const pluginInfo = await getPluginInfo(pluginName, context)

    // 显示插件信息
    showPluginInfo(pluginName, pluginInfo)

  } catch (error) {
    logger.error(`添加插件失败: ${error.message}`)
    process.exit(1)
  }
}

/**
 * 验证插件名称
 * @param {string} name - 插件名称
 */
function validatePluginName(name) {
  if (!name || typeof name !== 'string') {
    throw new Error('插件名称不能为空')
  }

  // 简单的npm包名验证
  const packageNameRegex = /^[a-z0-9-._~]+$/
  if (!packageNameRegex.test(name)) {
    throw new Error('插件名称格式不正确')
  }
}

/**
 * 获取插件信息
 * @param {string} pluginName - 插件名称
 * @param {string} context - 项目上下文
 * @returns {Promise<Object>} 插件信息
 */
async function getPluginInfo(pluginName, context) {
  try {
    const packageJsonPath = path.join(context, 'node_modules', pluginName, 'package.json')
    if (!require('fs').existsSync(packageJsonPath)) {
      return null
    }

    const pluginPackage = require(packageJsonPath)
    return {
      name: pluginPackage.name,
      version: pluginPackage.version,
      description: pluginPackage.description,
      keywords: pluginPackage.keywords || []
    }
  } catch (error) {
    return null
  }
}

/**
 * 显示插件信息
 * @param {string} pluginName - 插件名称
 * @param {Object} pluginInfo - 插件信息
 */
function showPluginInfo(pluginName, pluginInfo) {
  console.log()
  console.log(chalk.bold(`📦 已安装插件: ${chalk.cyan(pluginName)}`))
  
  if (pluginInfo) {
    console.log(chalk.dim(`版本: ${pluginInfo.version || 'unknown'}`))
    if (pluginInfo.description) {
      console.log(chalk.dim(`描述: ${pluginInfo.description}`))
    }
    if (pluginInfo.keywords && pluginInfo.keywords.length > 0) {
      console.log(chalk.dim(`标签: ${pluginInfo.keywords.join(', ')}`))
    }
  }
  
  console.log()
  console.log(chalk.dim('💡 如果这是一个Frontend CLI插件，你可能需要运行:'))
  console.log(chalk.dim(`   frontend invoke ${pluginName}`))
  console.log()
}