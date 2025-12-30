/**
 * InvokeCommand - 调用插件命令
 */

const chalk = require('chalk')
const logger = require('../utils/logger')

module.exports = function(program) {
  program
    .command('invoke <plugin-name>')
    .description('调用已安装的插件')
    .option('-f, --force', '强制执行')
    .action(invokePlugin)
}

async function invokePlugin(pluginName, options) {
  try {
    logger.info(`🚀 调用插件: ${chalk.cyan(pluginName)}`)
    console.log(`插件调用功能待实现: ${pluginName}`)
  } catch (error) {
    logger.error(`调用插件失败: ${error.message}`)
    process.exit(1)
  }
}