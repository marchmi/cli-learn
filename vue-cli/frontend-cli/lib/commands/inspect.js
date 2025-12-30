/**
 * InspectCommand - 检查项目配置命令
 */

const chalk = require('chalk')
const logger = require('../utils/logger')

module.exports = function(program) {
  program
    .command('inspect [path]')
    .description('检查项目配置')
    .option('-v, --verbose', '详细输出')
    .action((path, options) => {
      console.log('检查项目配置功能待实现')
    })
}