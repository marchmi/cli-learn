#!/usr/bin/env node

/**
 * Frontend CLI - 主入口文件
 * 
 * 该文件是CLI工具的入口点，负责：
 * 1. 环境检查和验证
 * 2. 命令注册和分发
 * 3. 全局选项处理
 * 4. 错误处理和用户体验
 */

// 检查Node.js版本
const requiredVersion = '12.0.0'
const currentVersion = process.version.slice(1) // 移除 'v' 前缀

if (compareVersions(currentVersion, requiredVersion) < 0) {
  console.error(`❌ Node.js版本过低！当前版本: ${currentVersion}, 需要: >= ${requiredVersion}`)
  process.exit(1)
}

// 依赖检查
try {
  require('commander')
  require('inquirer')
  require('chalk')
} catch (e) {
  console.error('❌ 缺少必要的依赖包，请运行: npm install')
  process.exit(1)
}

const program = require('commander')
const chalk = require('chalk')
const { version, description } = require('../package.json')

// 版本信息
program
  .name('frontend')
  .description(description)
  .version(version)

// 导入所有命令
const createCommand = require('../lib/commands/create')
const addCommand = require('../lib/commands/add')
const invokeCommand = require('../lib/commands/invoke')
const configCommand = require('../lib/commands/config')
const inspectCommand = require('../lib/commands/inspect')
const upgradeCommand = require('../lib/commands/upgrade')
const uiCommand = require('../lib/commands/ui')

// 注册命令
createCommand(program)
addCommand(program)
invokeCommand(program)
configCommand(program)
inspectCommand(program)
upgradeCommand(program)
uiCommand(program)

// 错误处理
program.on('command:*', ([cmd]) => {
  program.outputHelp()
  console.log()
  console.log(`  ❌ 未知命令: ${chalk.red(cmd)}`)
  process.exit(1)
})

// 帮助信息增强
program.on('--help', () => {
  console.log()
  console.log(`  💡 提示: 使用 ${chalk.cyan('frontend <command> --help')} 查看详细使用说明`)
  console.log()
})

// 解析命令行参数
program.parse(process.argv)

/**
 * 版本比较工具函数
 * @param {string} current - 当前版本
 * @param {string} required - 要求版本
 * @returns {number} 比较结果
 */
function compareVersions(current, required) {
  const currentParts = current.split('.').map(Number)
  const requiredParts = required.split('.').map(Number)
  
  for (let i = 0; i < Math.max(currentParts.length, requiredParts.length); i++) {
    const currentPart = currentParts[i] || 0
    const requiredPart = requiredParts[i] || 0
    
    if (currentPart < requiredPart) return -1
    if (currentPart > requiredPart) return 1
  }
  
  return 0
}