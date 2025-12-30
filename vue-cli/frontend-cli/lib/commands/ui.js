/**
 * UICommand - 图形界面命令
 */

const chalk = require('chalk')
const logger = require('../utils/logger')

module.exports = function(program) {
  program
    .command('ui')
    .description('启动图形界面')
    .option('-p, --port <port>', '端口号', '8080')
    .action((options) => {
      console.log(`启动图形界面 (端口: ${options.port})`)
      console.log('图形界面功能待实现')
    })
}