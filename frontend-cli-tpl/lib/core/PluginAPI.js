/**
 * PluginAPI - 插件API接口
 * 
 * 为插件开发者提供的统一API接口：
 * 1. 文件操作API
 * 2. 配置管理API
 * 3. 依赖管理API
 * 4. 模板渲染API
 * 5. 代码注入API
 * 
 * 开发指南：
 * - 提供链式调用的友好API
 * - 验证参数防止错误
 * - 支持异步操作
 * - 保持向后兼容性
 */

const path = require('path')

class PluginAPI {
  /**
   * 构造函数
   * @param {Generator} generator - Generator实例
   * @param {Object} options - 插件选项
   */
  constructor(generator, options = {}) {
    this.generator = generator
    this.options = options
    
    // 存储插件的导入和注入
    this.imports = {}
    this.injections = {}
    this.files = {}
    
    logger.debug('PluginAPI initialized', { options })
  }

  // ========== 文件操作API ==========

  /**
   * 添加文件到项目
   * @param {string} filePath - 文件路径
   * @param {string} content - 文件内容
   * @returns {PluginAPI}
   */
  addFile(filePath, content) {
    if (!filePath || typeof filePath !== 'string') {
      throw new Error('filePath must be a non-empty string')
    }
    
    this.generator.addFile(filePath, content)
    return this
  }

  /**
   * 从目录添加文件
   * @param {string} sourceDir - 源目录
   * @param {Object} options - 选项
   * @returns {PluginAPI}
   */
  addFilesFromDir(sourceDir, options = {}) {
    const { replace = {}, ignore = [] } = options
    
    // 读取目录中的文件
    const fs = require('fs-extra')
    const files = fs.readdirSync(sourceDir)
    
    files.forEach(file => {
      if (ignore.includes(file)) return
      
      const sourcePath = path.join(sourceDir, file)
      const stat = fs.statSync(sourcePath)
      
      if (stat.isFile()) {
        const content = fs.readFileSync(sourcePath, 'utf8')
        let targetPath = file
        
        // 应用替换规则
        Object.keys(replace).forEach(pattern => {
          targetPath = targetPath.replace(new RegExp(pattern), replace[pattern])
        })
        
        this.addFile(targetPath, content)
      }
    })
    
    return this
  }

  /**
   * 渲染模板文件
   * @param {string} templatePath - 模板路径
   * @param {Object} data - 模板数据
   * @param {string} targetPath - 目标路径
   * @returns {PluginAPI}
   */
  renderTemplate(templatePath, data = {}, targetPath = null) {
    const fs = require('fs-extra')
    
    if (!targetPath) {
      targetPath = templatePath.replace('.ejs', '')
    }
    
    const content = fs.readFileSync(templatePath, 'utf8')
    const rendered = require('ejs').render(content, data)
    
    this.addFile(targetPath, rendered)
    return this
  }

  // ========== 配置管理API ==========

  /**
   * 扩展package.json
   * @param {Object} pkg - package.json配置
   * @returns {PluginAPI}
   */
  extendPackage(pkg) {
    if (typeof pkg !== 'object' || pkg === null) {
      throw new Error('pkg must be an object')
    }
    
    this.generator.extendPackage(pkg)
    return this
  }

  /**
   * 添加依赖
   * @param {string} name - 依赖名称
   * @param {string} version - 版本
   * @param {boolean} isDev - 是否为开发依赖
   * @returns {PluginAPI}
   */
  addDependency(name, version = 'latest', isDev = false) {
    if (!name || typeof name !== 'string') {
      throw new Error('name must be a non-empty string')
    }
    
    const deps = isDev ? 'devDependencies' : 'dependencies'
    this.generator.pkg[deps][name] = version
    
    return this
  }

  /**
   * 添加脚本
   * @param {string} scriptName - 脚本名称
   * @param {string} script - 脚本内容
   * @returns {PluginAPI}
   */
  addScript(scriptName, script) {
    if (!scriptName || typeof scriptName !== 'string') {
      throw new Error('scriptName must be a non-empty string')
    }
    
    this.generator.pkg.scripts[scriptName] = script
    return this
  }

  /**
   * 设置配置
   * @param {string} key - 配置键
   * @param {*} value - 配置值
   * @returns {PluginAPI}
   */
  setConfig(key, value) {
    if (!key || typeof key !== 'string') {
      throw new Error('key must be a non-empty string')
    }
    
    this.generator.pkg[key] = value
    return this
  }

  // ========== 代码注入API ==========

  /**
   * 添加导入语句
   * @param {string} filePath - 文件路径
   * @param {string} importStatement - 导入语句
   * @returns {PluginAPI}
   */
  addImport(filePath, importStatement) {
    if (!filePath || typeof filePath !== 'string') {
      throw new Error('filePath must be a non-empty string')
    }
    
    if (!importStatement || typeof importStatement !== 'string') {
      throw new Error('importStatement must be a non-empty string')
    }
    
    this.generator.addImport(filePath, importStatement)
    return this
  }

  /**
   * 添加配置注入
   * @param {string} filePath - 文件路径
   * @param {Object} injection - 注入配置
   * @returns {PluginAPI}
   */
  addInjection(filePath, injection) {
    if (!filePath || typeof filePath !== 'string') {
      throw new Error('filePath must be a non-empty string')
    }
    
    if (typeof injection !== 'object' || injection === null) {
      throw new Error('injection must be an object')
    }
    
    this.generator.addInjection(filePath, injection)
    return this
  }

  /**
   * 在文件中追加内容
   * @param {string} filePath - 文件路径
   * @param {string} content - 追加内容
   * @returns {PluginAPI}
   */
  appendToFile(filePath, content) {
    if (!this.files[filePath]) {
      this.files[filePath] = ''
    }
    this.files[filePath] += content
    return this
  }

  /**
   * 在文件开头添加内容
   * @param {string} filePath - 文件路径
   * @param {string} content - 插入内容
   * @returns {PluginAPI}
   */
  prependToFile(filePath, content) {
    if (!this.files[filePath]) {
      this.files[filePath] = content
    } else {
      this.files[filePath] = content + this.files[filePath]
    }
    return this
  }

  // ========== 模板API ==========

  /**
   * 获取模板数据
   * @returns {Object} 模板数据
   */
  getTemplateData() {
    return this.generator.getTemplateData()
  }

  /**
   * 渲染字符串模板
   * @param {string} template - 模板字符串
   * @param {Object} data - 数据
   * @returns {string} 渲染结果
   */
  render(template, data = {}) {
    return require('ejs').render(template, { ...this.getTemplateData(), ...data })
  }

  // ========== 工具API ==========

  /**
   * 检查文件是否存在
   * @param {string} filePath - 文件路径
   * @returns {boolean} 是否存在
   */
  hasFile(filePath) {
    return this.generator.files.hasOwnProperty(filePath)
  }

  /**
   * 获取文件内容
   * @param {string} filePath - 文件路径
   * @returns {string} 文件内容
   */
  getFile(filePath) {
    return this.generator.files[filePath]
  }

  /**
   * 删除文件
   * @param {string} filePath - 文件路径
   * @returns {PluginAPI}
   */
  removeFile(filePath) {
    delete this.generator.files[filePath]
    return this
  }

  /**
   * 获取项目路径
   * @returns {string} 项目路径
   */
  getProjectPath() {
    return this.generator.context
  }

  /**
   * 获取插件选项
   * @returns {Object} 插件选项
   */
  getOptions() {
    return this.options
  }

  /**
   * 获取配置值
   * @param {string} key - 配置键
   * @param {*} defaultValue - 默认值
   * @returns {*} 配置值
   */
  getConfig(key, defaultValue = null) {
    return this.generator.options.config?.[key] || defaultValue
  }

  // ========== 生命周期钩子 ==========

  /**
   * 添加初始化钩子
   * @param {Function} callback - 回调函数
   * @returns {PluginAPI}
   */
  onInit(callback) {
    if (typeof callback !== 'function') {
      throw new Error('callback must be a function')
    }
    
    this.generator.addPostProcess(async (files) => {
      await callback(files)
    })
    
    return this
  }

  /**
   * 添加完成钩子
   * @param {Function} callback - 回调函数
   * @returns {PluginAPI}
   */
  onComplete(callback) {
    if (typeof callback !== 'function') {
      throw new Error('callback must be a function')
    }
    
    // 在生成完成后执行
    this.generator.addPostProcess(async (files) => {
      await callback(this.generator.context)
    })
    
    return this
  }

  // ========== 验证工具 ==========

  /**
   * 验证文件路径
   * @param {string} filePath - 文件路径
   * @returns {boolean} 是否有效
   */
  isValidFilePath(filePath) {
    if (typeof filePath !== 'string') return false
    if (filePath.includes('..')) return false // 防止目录遍历
    if (filePath.startsWith('/')) return false // 必须是相对路径
    return true
  }

  /**
   * 验证包名
   * @param {string} name - 包名
   * @returns {boolean} 是否有效
   */
  isValidPackageName(name) {
    if (typeof name !== 'string') return false
    if (!name.match(/^[a-z0-9-._]+$/i)) return false
    return true
  }

  /**
   * 验证版本号
   * @param {string} version - 版本号
   * @returns {boolean} 是否有效
   */
  isValidVersion(version) {
    if (typeof version !== 'string') return false
    const semver = require('semver')
    return semver.valid(version) !== null
  }
}

// 导入logger
const logger = require('../utils/logger')

module.exports = PluginAPI