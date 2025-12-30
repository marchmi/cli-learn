/**
 * ConfigCommand - 配置管理命令
 * 
 * 命令格式：
 *   frontend config <sub-command> [options]
 * 
 * 子命令：
 *   list      列出所有配置
 *   get <key> 获取配置值
 *   set <key> <value> 设置配置值
 *   delete <key> 删除配置
 */

// 导入其他模块
const path = require('path')
const fs = require('fs-extra')
const inquirer = require('inquirer')
const chalk = require('chalk')

const logger = require('../utils/logger')

// 配置文件路径
const configFile = path.resolve(process.env.HOME || process.env.USERPROFILE, '.frontendrc.json')

/**
 * 获取默认配置
 * @returns {Object} 默认配置对象
 */
function getDefaultConfig() {
  return {
    packageManager: 'npm',
    git: true,
    editor: 'vscode',
    features: [],
    presets: {}
  }
}

/**
 * 读取配置
 * @returns {Object} 配置对象
 */
function readConfig() {
  try {
    if (fs.existsSync(configFile)) {
      return fs.readJSONSync(configFile)
    }
  } catch (error) {
    logger.error('读取配置文件失败:', error.message)
  }
  return getDefaultConfig()
}

/**
 * 写入配置
 * @param {Object} config - 配置对象
 */
function writeConfig(config) {
  try {
    fs.ensureFileSync(configFile)
    fs.writeJSONSync(configFile, config, { spaces: 2 })
    logger.success('配置文件已更新')
  } catch (error) {
    logger.error('写入配置文件失败:', error.message)
    process.exit(1)
  }
}

module.exports = function(program) {
  program
    .command('config')
    .description('管理CLI配置')
    .action(handleConfigCommand)
  
  program
    .command('config:list')
    .description('列出所有配置')
    .action(listConfig)
  
  program
    .command('config:get <key>')
    .description('获取配置值')
    .action(getConfig)
  
  program
    .command('config:set <key> <value>')
    .description('设置配置值')
    .action(setConfig)
  
  program
    .command('config:delete <key>')
    .description('删除配置')
    .action(deleteConfig)
}

/**
 * 处理配置命令
 */
async function handleConfigCommand() {
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: '选择操作:',
      choices: [
        { name: '列出配置', value: 'list' },
        { name: '设置配置', value: 'set' },
        { name: '删除配置', value: 'delete' },
        { name: '退出', value: 'exit' }
      ]
    }
  ])

  if (answers.action === 'exit') {
    process.exit(0)
  }

  switch (answers.action) {
    case 'list':
      listConfig()
      break
    case 'set':
      await setConfigInteractive()
      break
    case 'delete':
      await deleteConfigInteractive()
      break
  }
}

/**
 * 列出配置
 */
function listConfig() {
  const config = readConfig()
  
  console.log(chalk.bold('\n📋 当前配置:'))
  console.log(JSON.stringify(config, null, 2))
  console.log(chalk.dim(`配置文件位置: ${configFile}`))
}

/**
 * 获取配置
 * @param {string} key - 配置键
 */
function getConfig(key) {
  const config = readConfig()
  const value = key.split('.').reduce((obj, k) => obj && obj[k], config)
  
  if (value === undefined) {
    logger.warn(`配置项 "${key}" 不存在`)
    return
  }
  
  console.log(value)
}

/**
 * 设置配置
 * @param {string} key - 配置键
 * @param {string} value - 配置值
 */
function setConfig(key, value) {
  const config = readConfig()
  const keys = key.split('.')
  const lastKey = keys.pop()
  
  let target = config
  for (const k of keys) {
    if (!target[k] || typeof target[k] !== 'object') {
      target[k] = {}
    }
    target = target[k]
  }
  
  // 尝试解析JSON值
  let parsedValue
  try {
    parsedValue = JSON.parse(value)
  } catch {
    parsedValue = value
  }
  
  target[lastKey] = parsedValue
  writeConfig(config)
}

/**
 * 删除配置
 * @param {string} key - 配置键
 */
function deleteConfig(key) {
  const config = readConfig()
  const keys = key.split('.')
  const lastKey = keys.pop()
  
  let target = config
  for (const k of keys) {
    if (!target[k] || typeof target[k] !== 'object') {
      logger.warn(`配置项 "${key}" 不存在`)
      return
    }
    target = target[k]
  }
  
  if (lastKey in target) {
    delete target[lastKey]
    writeConfig(config)
  } else {
    logger.warn(`配置项 "${key}" 不存在`)
  }
}

/**
 * 交互式设置配置
 */
async function setConfigInteractive() {
  const config = readConfig()
  
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'key',
      message: '选择要配置的项:',
      choices: [
        { name: '默认包管理器 (packageManager)', value: 'packageManager' },
        { name: '默认编辑器 (editor)', value: 'editor' },
        { name: 'Git初始化 (git)', value: 'git' },
        { name: '退出', value: 'exit' }
      ]
    }
  ])

  if (answers.key === 'exit') {
    return
  }

  let valuePrompt
  let defaultValue

  switch (answers.key) {
    case 'packageManager':
      valuePrompt = {
        type: 'list',
        name: 'value',
        message: '选择包管理器:',
        choices: ['npm', 'yarn', 'pnpm'],
        default: config.packageManager || 'npm'
      }
      break
    case 'editor':
      valuePrompt = {
        type: 'list',
        name: 'value',
        message: '选择编辑器:',
        choices: ['vscode', 'webstorm', 'vim', 'sublime'],
        default: config.editor || 'vscode'
      }
      break
    case 'git':
      valuePrompt = {
        type: 'confirm',
        name: 'value',
        message: '默认初始化Git仓库?',
        default: config.git !== false
      }
      break
    default:
      valuePrompt = {
        type: 'input',
        name: 'value',
        message: `输入${answers.key}的值:`,
        default: config[answers.key] || ''
      }
  }

  const { value } = await inquirer.prompt([valuePrompt])
  config[answers.key] = value
  writeConfig(config)
}

/**
 * 交互式删除配置
 */
async function deleteConfigInteractive() {
  const config = readConfig()
  const keys = Object.keys(config)
  
  if (keys.length === 0) {
    logger.info('没有可删除的配置项')
    return
  }

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'key',
      message: '选择要删除的配置项:',
      choices: [...keys, { name: '取消', value: 'cancel' }]
    }
  ])

  if (answers.key === 'cancel') {
    return
  }

  delete config[answers.key]
  writeConfig(config)
}