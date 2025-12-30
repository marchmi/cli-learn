/**
 * PluginManager.js - 插件管理器
 * 
 * 负责：
 * 1. 插件注册和发现
 * 2. 插件生命周期管理
 * 3. 插件依赖管理
 * 4. 插件配置验证
 */

const path = require('path')
const fs = require('fs-extra')
const EventEmitter = require('events')

class PluginManager extends EventEmitter {
  constructor() {
    super()
    this.plugins = new Map()
    this.pluginConfigs = new Map()
    this.hooks = new Map()
    this.initialized = false
  }

  /**
   * 初始化插件管理器
   */
  async init() {
    if (this.initialized) return

    console.log('初始化插件管理器...')
    
    // 注册内置插件
    await this.loadBuiltInPlugins()
    
    // 扫描项目插件
    await this.scanProjectPlugins()
    
    this.initialized = true
    console.log('插件管理器初始化完成')
  }

  /**
   * 加载内置插件
   */
  async loadBuiltInPlugins() {
    const builtInPlugins = [
      {
        id: 'vue-router',
        name: 'Vue Router',
        version: '1.0.0',
        description: 'Vue.js官方路由管理器',
        type: 'framework',
        hooks: {
          'project:beforeCreate': 'onBeforeProjectCreate',
          'project:created': 'onProjectCreated'
        }
      },
      {
        id: 'vuex',
        name: 'Vuex',
        version: '1.0.0',
        description: 'Vue.js官方状态管理库',
        type: 'state-management',
        hooks: {
          'project:beforeCreate': 'onBeforeProjectCreate',
          'project:created': 'onProjectCreated'
        }
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        version: '1.0.0',
        description: 'JavaScript的超集，添加了静态类型',
        type: 'language',
        hooks: {
          'project:beforeCreate': 'onBeforeProjectCreate',
          'project:created': 'onProjectCreated'
        }
      },
      {
        id: 'pwa',
        name: 'PWA',
        version: '1.0.0',
        description: 'Progressive Web App支持',
        type: 'feature',
        hooks: {
          'project:beforeCreate': 'onBeforeProjectCreate',
          'project:created': 'onProjectCreated'
        }
      }
    ]

    for (const plugin of builtInPlugins) {
      await this.registerPlugin(plugin)
    }
  }

  /**
   * 扫描项目插件
   */
  async scanProjectPlugins() {
    const pluginsDir = path.join(process.cwd(), 'frontend-plugins')
    
    try {
      if (await fs.pathExists(pluginsDir)) {
        const pluginDirs = await fs.readdir(pluginsDir)
        
        for (const pluginDir of pluginDirs) {
          const pluginPath = path.join(pluginsDir, pluginDir)
          const stat = await fs.stat(pluginPath)
          
          if (stat.isDirectory()) {
            const pluginConfig = await this.loadPluginConfig(pluginPath)
            if (pluginConfig) {
              await this.registerPlugin(pluginConfig, pluginPath)
            }
          }
        }
      }
    } catch (error) {
      console.warn('扫描项目插件失败:', error.message)
    }
  }

  /**
   * 加载插件配置
   * @param {string} pluginPath - 插件路径
   * @returns {object|null} 插件配置
   */
  async loadPluginConfig(pluginPath) {
    try {
      const configPath = path.join(pluginPath, 'plugin.config.js')
      
      if (await fs.pathExists(configPath)) {
        const configModule = require(configPath)
        return configModule.default || configModule
      }
    } catch (error) {
      console.warn(`加载插件配置失败: ${pluginPath}`, error.message)
    }
    
    return null
  }

  /**
   * 注册插件
   * @param {object} pluginConfig - 插件配置
   * @param {string} pluginPath - 插件路径
   */
  async registerPlugin(pluginConfig, pluginPath = null) {
    if (!pluginConfig || !pluginConfig.id) {
      throw new Error('插件配置无效')
    }

    const pluginId = pluginConfig.id
    
    if (this.plugins.has(pluginId)) {
      console.warn(`插件 ${pluginId} 已存在，将被覆盖`)
    }

    // 加载插件实现
    let pluginImplementation = null
    if (pluginPath) {
      try {
        const pluginMain = path.join(pluginPath, 'index.js')
        if (await fs.pathExists(pluginMain)) {
          pluginImplementation = require(pluginMain)
        }
      } catch (error) {
        console.warn(`加载插件实现失败: ${pluginPath}`, error.message)
      }
    }

    const plugin = {
      ...pluginConfig,
      path: pluginPath,
      implementation: pluginImplementation,
      loaded: false,
      active: false,
      registeredAt: new Date().toISOString()
    }

    this.plugins.set(pluginId, plugin)
    this.pluginConfigs.set(pluginId, pluginConfig)

    // 注册钩子
    if (pluginConfig.hooks) {
      for (const [hookName, handlerName] of Object.entries(pluginConfig.hooks)) {
        this.registerHook(hookName, pluginId, handlerName)
      }
    }

    console.log(`插件 ${pluginConfig.name} (${pluginId}) 注册成功`)
  }

  /**
   * 注册钩子
   * @param {string} hookName - 钩子名称
   * @param {string} pluginId - 插件ID
   * @param {string} handlerName - 处理器名称
   */
  registerHook(hookName, pluginId, handlerName) {
    if (!this.hooks.has(hookName)) {
      this.hooks.set(hookName, [])
    }

    const handlers = this.hooks.get(hookName)
    handlers.push({
      pluginId,
      handlerName,
      handler: this.getHookHandler(pluginId, handlerName)
    })
  }

  /**
   * 获取钩子处理器
   * @param {string} pluginId - 插件ID
   * @param {string} handlerName - 处理器名称
   * @returns {function} 处理器函数
   */
  getHookHandler(pluginId, handlerName) {
    const plugin = this.plugins.get(pluginId)
    
    if (!plugin || !plugin.implementation) {
      return () => console.warn(`插件 ${pluginId} 的处理器 ${handlerName} 不可用`)
    }

    const handler = plugin.implementation[handlerName]
    
    if (typeof handler === 'function') {
      return handler.bind(plugin.implementation)
    }

    return () => console.warn(`插件 ${pluginId} 中未找到处理器 ${handlerName}`)
  }

  /**
   * 激活插件
   * @param {string} pluginId - 插件ID
   */
  async activatePlugin(pluginId) {
    const plugin = this.plugins.get(pluginId)
    
    if (!plugin) {
      throw new Error(`插件 ${pluginId} 不存在`)
    }

    if (plugin.active) {
      console.log(`插件 ${pluginId} 已经激活`)
      return
    }

    try {
      // 执行插件的激活钩子
      await this.executeHook('plugin:beforeActivate', { pluginId })
      
      plugin.active = true
      
      // 执行插件的初始化方法
      if (plugin.implementation && typeof plugin.implementation.activate === 'function') {
        await plugin.implementation.activate()
      }

      await this.executeHook('plugin:activated', { pluginId })
      
      console.log(`插件 ${pluginId} 激活成功`)
    } catch (error) {
      console.error(`插件 ${pluginId} 激活失败:`, error.message)
      throw error
    }
  }

  /**
   * 停用插件
   * @param {string} pluginId - 插件ID
   */
  async deactivatePlugin(pluginId) {
    const plugin = this.plugins.get(pluginId)
    
    if (!plugin) {
      throw new Error(`插件 ${pluginId} 不存在`)
    }

    if (!plugin.active) {
      console.log(`插件 ${pluginId} 已经停用`)
      return
    }

    try {
      await this.executeHook('plugin:beforeDeactivate', { pluginId })
      
      plugin.active = false
      
      // 执行插件的停用方法
      if (plugin.implementation && typeof plugin.implementation.deactivate === 'function') {
        await plugin.implementation.deactivate()
      }

      await this.executeHook('plugin:deactivated', { pluginId })
      
      console.log(`插件 ${pluginId} 停用成功`)
    } catch (error) {
      console.error(`插件 ${pluginId} 停用失败:`, error.message)
      throw error
    }
  }

  /**
   * 执行钩子
   * @param {string} hookName - 钩子名称
   * @param {object} data - 钩子数据
   */
  async executeHook(hookName, data = {}) {
    if (!this.hooks.has(hookName)) {
      return
    }

    const handlers = this.hooks.get(hookName)
    
    for (const { handler } of handlers) {
      try {
        await handler(data)
      } catch (error) {
        console.error(`钩子 ${hookName} 执行失败:`, error.message)
      }
    }
  }

  /**
   * 获取插件列表
   * @param {boolean} activeOnly - 只返回激活的插件
   * @returns {array} 插件列表
   */
  getPlugins(activeOnly = false) {
    const plugins = Array.from(this.plugins.values())
    
    if (activeOnly) {
      return plugins.filter(plugin => plugin.active)
    }
    
    return plugins
  }

  /**
   * 获取插件
   * @param {string} pluginId - 插件ID
   * @returns {object|null} 插件对象
   */
  getPlugin(pluginId) {
    return this.plugins.get(pluginId) || null
  }

  /**
   * 检查插件是否已安装
   * @param {string} pluginId - 插件ID
   * @returns {boolean} 是否已安装
   */
  hasPlugin(pluginId) {
    return this.plugins.has(pluginId)
  }

  /**
   * 移除插件
   * @param {string} pluginId - 插件ID
   */
  async removePlugin(pluginId) {
    const plugin = this.plugins.get(pluginId)
    
    if (!plugin) {
      throw new Error(`插件 ${pluginId} 不存在`)
    }

    // 停用插件
    if (plugin.active) {
      await this.deactivatePlugin(pluginId)
    }

    // 移除钩子
    for (const [hookName, handlers] of this.hooks.entries()) {
      const filteredHandlers = handlers.filter(h => h.pluginId !== pluginId)
      
      if (filteredHandlers.length === 0) {
        this.hooks.delete(hookName)
      } else {
        this.hooks.set(hookName, filteredHandlers)
      }
    }

    this.plugins.delete(pluginId)
    this.pluginConfigs.delete(pluginId)

    console.log(`插件 ${pluginId} 移除成功`)
  }

  /**
   * 获取可用钩子列表
   * @returns {array} 钩子列表
   */
  getAvailableHooks() {
    return Array.from(this.hooks.keys())
  }

  /**
   * 获取插件统计信息
   * @returns {object} 统计信息
   */
  getStats() {
    const allPlugins = this.getPlugins()
    const activePlugins = this.getPlugins(true)
    
    return {
      total: allPlugins.length,
      active: activePlugins.length,
      inactive: allPlugins.length - activePlugins.length,
      hooks: this.hooks.size
    }
  }
}

module.exports = PluginManager