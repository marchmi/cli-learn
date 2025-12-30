/**
 * PluginManager - 插件管理器
 */

const path = require('path')
const fs = require('fs-extra')
const logger = require('../utils/logger')

class PluginManager {
  constructor() {
    this.plugins = new Map()
    this.pluginPaths = [
      path.join(process.cwd(), 'node_modules'),
      path.join(__dirname, '../plugins')
    ]
  }

  /**
   * 加载插件
   * @param {string} pluginName - 插件名称
   * @returns {Promise<Object>} 插件实例
   */
  async loadPlugin(pluginName) {
    try {
      logger.info(`加载插件: ${pluginName}`)
      
      const plugin = require(pluginName)
      this.plugins.set(pluginName, plugin)
      
      logger.success(`插件加载成功: ${pluginName}`)
      return plugin
    } catch (error) {
      logger.error(`加载插件失败: ${pluginName}`, error)
      throw error
    }
  }

  /**
   * 获取插件
   * @param {string} pluginName - 插件名称
   * @returns {Object} 插件实例
   */
  getPlugin(pluginName) {
    return this.plugins.get(pluginName)
  }

  /**
   * 列出所有插件
   * @returns {Array} 插件列表
   */
  listPlugins() {
    return Array.from(this.plugins.keys())
  }

  /**
   * 卸载插件
   * @param {string} pluginName - 插件名称
   */
  unloadPlugin(pluginName) {
    this.plugins.delete(pluginName)
    logger.info(`插件卸载: ${pluginName}`)
  }
}

module.exports = PluginManager