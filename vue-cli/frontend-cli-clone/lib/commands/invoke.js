/**
 * InvokeCommand - 插件调用命令
 * 
 * 命令格式：
 *   frontend invoke <plugin-name> [options]
 *   fv <plugin-name> [options]
 * 
 * 选项：
 *   --mode <mode>        指定模式 (development/production)
 *   --args <args>        传递参数给插件
 */

const path = require('path')
const fs = require('fs-extra')
const inquirer = require('inquirer')
const chalk = require('chalk')

const logger = require('../utils/logger')
const PluginAPI = require('../core/PluginAPI')

module.exports = function(program) {
  program
    .command('invoke <plugin-name>')
    .description('调用插件')
    .option('-m, --mode <mode>', '指定模式 (development/production)')
    .option('-a, --args <args>', '传递参数给插件')
    .action(invokePlugin)
}

/**
 * 调用插件
 * @param {string} pluginName - 插件名称
 * @param {Object} options - 命令行选项
 */
async function invokePlugin(pluginName, options) {
  try {
    // 获取项目上下文
    const context = process.cwd()

    // 检查是否在有效的项目目录中
    const packageJsonPath = path.join(context, 'package.json')
    if (!fs.existsSync(packageJsonPath)) {
      throw new Error('当前目录不是一个有效的项目目录')
    }

    // 检查插件是否存在
    const pluginPath = path.join(context, 'node_modules', pluginName)
    if (!fs.existsSync(pluginPath)) {
      throw new Error(`插件 ${pluginName} 未安装`)
    }

    // 尝试加载插件
    const plugin = await loadPlugin(pluginName, context)

    if (!plugin) {
      throw new Error(`无法加载插件 ${pluginName}`)
    }

    // 确定模式
    const mode = options.mode || 'development'

    console.log(chalk.bold(`\n🔌 调用插件: ${chalk.cyan(pluginName)} (${mode}模式)`))

    // 如果插件有invoke方法，调用它
    if (typeof plugin.invoke === 'function') {
      // 解析args参数
      let args = []
      if (options.args) {
        try {
          args = JSON.parse(options.args)
        } catch {
          // 如果不是JSON格式，则作为字符串数组处理
          args = [options.args]
        }
      }

      // 创建插件API
      const pluginAPI = new PluginAPI(context, mode)

      // 调用插件
      await plugin.invoke(pluginAPI, args)
    } else {
      logger.warn(`插件 ${pluginName} 没有可调用的方法`)
    }

    console.log()

  } catch (error) {
    logger.error(`调用插件失败: ${error.message}`)
    process.exit(1)
  }
}

/**
 * 加载插件
 * @param {string} pluginName - 插件名称
 * @param {string} context - 项目上下文
 * @returns {Promise<Object>} 插件对象
 */
async function loadPlugin(pluginName, context) {
  try {
    // 尝试不同的插件入口文件
    const possibleEntries = [
      path.join(context, 'node_modules', pluginName, 'index.js'),
      path.join(context, 'node_modules', pluginName, 'lib', 'index.js'),
      path.join(context, 'node_modules', pluginName, 'plugin.js'),
      path.join(context, 'node_modules', pluginName, 'frontend-plugin.js')
    ]

    for (const entry of possibleEntries) {
      if (fs.existsSync(entry)) {
        return require(entry)
      }
    }

    // 尝试从package.json读取main字段
    const packageJsonPath = path.join(context, 'node_modules', pluginName, 'package.json')
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = fs.readJSONSync(packageJsonPath)
      if (packageJson.main) {
        const mainPath = path.join(context, 'node_modules', pluginName, packageJson.main)
        if (fs.existsSync(mainPath)) {
          return require(mainPath)
        }
      }
    }

    return null
  } catch (error) {
    logger.error(`加载插件 ${pluginName} 失败:`, error.message)
    return null
  }
}