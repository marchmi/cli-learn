/**
 * InspectCommand - 检查项目配置命令
 * 
 * 命令格式：
 *   frontend inspect [path] [options]
 *   fi [path] [options]
 * 
 * 选项：
 *   --mode <mode>        指定模式 (development/production)
 *   --plugin <name>      检查特定插件
 */

const path = require('path')
const fs = require('fs-extra')
const chalk = require('chalk')

const logger = require('../utils/logger')

module.exports = function(program) {
  program
    .command('inspect [path]')
    .description('检查项目配置')
    .option('-m, --mode <mode>', '指定模式 (development/production)')
    .option('-p, --plugin <name>', '检查特定插件')
    .action(inspectProject)
}

/**
 * 检查项目配置
 * @param {string} projectPath - 项目路径
 * @param {Object} options - 命令行选项
 */
async function inspectProject(projectPath, options) {
  try {
    // 确定项目路径
    const context = projectPath ? path.resolve(process.cwd(), projectPath) : process.cwd()

    // 检查路径是否存在
    if (!fs.existsSync(context)) {
      throw new Error(`路径不存在: ${context}`)
    }

    // 检查是否是有效的项目目录
    const packageJsonPath = path.join(context, 'package.json')
    if (!fs.existsSync(packageJsonPath)) {
      throw new Error('当前目录不是一个有效的项目目录')
    }

    // 读取package.json
    const packageJson = fs.readJSONSync(packageJsonPath)

    // 确定检查模式
    const mode = options.mode || 'development'

    console.log(chalk.bold(`\n🔍 检查项目配置 (${mode}模式)`))
    console.log(chalk.dim(`项目路径: ${context}`))

    // 检查基本配置
    console.log(chalk.bold('\n📦 基本信息:'))
    console.log(`名称: ${packageJson.name || 'unknown'}`)
    console.log(`版本: ${packageJson.version || 'unknown'}`)
    console.log(`描述: ${packageJson.description || '无'}`)

    // 检查脚本
    if (packageJson.scripts) {
      console.log(chalk.bold('\n📜 可用脚本:'))
      Object.keys(packageJson.scripts).forEach(script => {
        console.log(`  ${chalk.cyan(script)}: ${packageJson.scripts[script]}`)
      })
    }

    // 检查依赖
    if (packageJson.dependencies) {
      console.log(chalk.bold('\n📦 运行时依赖:'))
      console.log(Object.keys(packageJson.dependencies).join(', ') || '无')
    }

    if (packageJson.devDependencies) {
      console.log(chalk.bold('\n🛠️ 开发依赖:'))
      console.log(Object.keys(packageJson.devDependencies).join(', ') || '无')
    }

    // 检查配置文件
    console.log(chalk.bold('\n⚙️ 配置文件:'))
    const configFiles = [
      { name: 'webpack配置', patterns: ['webpack.config.js', 'webpack.config.ts'] },
      { name: 'Babel配置', patterns: ['.babelrc', '.babelrc.js', 'babel.config.js'] },
      { name: 'ESLint配置', patterns: ['.eslintrc.js', '.eslintrc.json', '.eslintrc.yaml'] },
      { name: 'TypeScript配置', patterns: ['tsconfig.json'] },
      { name: 'PostCSS配置', patterns: ['postcss.config.js', '.postcssrc.js'] },
      { name: 'Vue配置', patterns: ['vue.config.js'] }
    ]

    configFiles.forEach(config => {
      const exists = config.patterns.some(pattern => {
        return fs.existsSync(path.join(context, pattern))
      })
      console.log(`${config.name}: ${exists ? chalk.green('✓') : chalk.red('✗')}`)
    })

    // 如果指定了插件，检查特定插件
    if (options.plugin) {
      console.log(chalk.bold(`\n🔌 检查插件: ${options.plugin}`))
      const pluginExists = await checkPlugin(options.plugin, context)
      if (pluginExists) {
        console.log(chalk.green(`✓ 插件 ${options.plugin} 已安装`))
        // 这里可以添加更多插件特定的检查
      } else {
        console.log(chalk.red(`✗ 插件 ${options.plugin} 未安装`))
      }
    }

    console.log()

  } catch (error) {
    logger.error(`检查失败: ${error.message}`)
    process.exit(1)
  }
}

/**
 * 检查插件是否已安装
 * @param {string} pluginName - 插件名称
 * @param {string} context - 项目上下文
 * @returns {Promise<boolean>} 是否已安装
 */
async function checkPlugin(pluginName, context) {
  try {
    const pluginPath = path.join(context, 'node_modules', pluginName)
    return fs.existsSync(pluginPath)
  } catch (error) {
    return false
  }
}