/**
 * Generator - 代码生成核心类
 * 
 * 负责项目代码的生成和管理：
 * 1. 虚拟文件树构建
 * 2. 模板渲染和文件生成
 * 3. 代码注入和修改
 * 4. 文件冲突处理
 * 5. 后处理钩子执行
 * 
 * 开发指南：
 * - 使用EJS模板引擎进行文件渲染
 * - 实现虚拟文件系统避免直接写入
 * - 提供安全的代码注入机制
 * - 支持插件系统的文件生成
 */

const path = require('path')
const ejs = require('ejs')
const fs = require('fs-extra')

// 导入工具模块
const logger = require('../utils/logger')
const fileSystem = require('../utils/fileSystem')
const PluginAPI = require('./PluginAPI')

class Generator {
  /**
   * 构造函数
   * @param {string} context - 项目根目录
   * @param {Object} options - 生成器选项
   */
  constructor(context, options = {}) {
    this.context = context
    this.options = options
    
    // 虚拟文件树
    this.files = {}
    this.filesModifyRecord = new Set()
    
    // 插件管理
    this.plugins = options.plugins || []
    this.pluginAPI = new PluginAPI(this)
    
    // 文件中间件
    this.fileMiddlewares = []
    this.postProcessFilesCbs = []
    
    // 包管理
    this.pkg = {
      name: options.name || 'frontend-project',
      version: '0.1.0',
      scripts: {},
      dependencies: {},
      devDependencies: {}
    }
    
    logger.debug('Generator initialized', { context, plugins: this.plugins.length })
  }

  /**
   * 生成项目文件主流程
   * @param {Object} options - 生成选项
   * @returns {Promise<void>}
   */
  async generate(options = {}) {
    try {
      logger.info('🎨 开始生成项目文件')

      // 1. 初始化插件
      await this.initPlugins()

      // 2. 应用文件中间件
      await this.applyFileMiddlewares()

      // 3. 渲染模板文件
      await this.renderTemplates()

      // 4. 注入代码
      await this.injectCode()

      // 5. 执行后处理
      await this.postProcessFiles()

      // 6. 持久化文件
      await this.writeFiles()

      // 7. 更新package.json
      await this.updatePackageJson()

      logger.success('✅ 项目文件生成完成')
      
    } catch (error) {
      logger.error('文件生成失败:', error)
      throw error
    }
  }

  /**
   * 初始化插件系统
   * @returns {Promise<void>}
   */
  async initPlugins() {
    logger.debug('初始化插件系统')

    for (const plugin of this.plugins) {
      try {
        // 加载插件的generator
        const generator = await this.loadPluginGenerator(plugin)
        
        if (generator) {
          // 创建插件API实例
          const api = new PluginAPI(this, plugin.options)
          
          // 执行插件的generate方法
          if (typeof generator.generate === 'function') {
            await generator.generate(api, plugin.options)
          }
          
          // 如果插件有文件渲染逻辑
          if (generator.files && typeof generator.files === 'object') {
            await this.addPluginFiles(generator.files)
          }
          
          logger.debug(`插件 ${plugin.name} 初始化完成`)
        }
      } catch (error) {
        logger.warn(`插件 ${plugin.name} 初始化失败:`, error.message)
        // 插件失败不应该中断整个生成过程
      }
    }
  }

  /**
   * 加载插件的generator
   * @param {Object} plugin - 插件对象
   * @returns {Promise<Object|null>} generator模块
   */
  async loadPluginGenerator(plugin) {
    try {
      // 尝试从插件路径加载generator
      const generatorPath = path.join(plugin.path, 'generator.js')
      
      if (await fs.pathExists(generatorPath)) {
        return require(generatorPath)
      }
      
      // 如果插件提供了内置的generator
      if (plugin.generator) {
        return plugin.generator
      }
      
      return null
    } catch (error) {
      logger.warn(`加载插件 ${plugin.name} generator 失败:`, error.message)
      return null
    }
  }

  /**
   * 添加插件文件
   * @param {Object} files - 文件对象
   * @returns {Promise<void>}
   */
  async addPluginFiles(files) {
    Object.assign(this.files, files)
  }

  /**
   * 应用文件中间件
   * @returns {Promise<void>}
   */
  async applyFileMiddlewares() {
    for (const middleware of this.fileMiddlewares) {
      await middleware(this.files, ejs.render)
    }
  }

  /**
   * 渲染模板文件
   * @returns {Promise<void>}
   */
  async renderTemplates() {
    for (const [filePath, content] of Object.entries(this.files)) {
      if (typeof content === 'string' && this.shouldRender(filePath)) {
        try {
          this.files[filePath] = ejs.render(content, this.getTemplateData())
        } catch (error) {
          logger.warn(`模板渲染失败: ${filePath}`, error.message)
        }
      }
    }
  }

  /**
   * 判断文件是否需要渲染
   * @param {string} filePath - 文件路径
   * @returns {boolean} 是否需要渲染
   */
  shouldRender(filePath) {
    const renderExtensions = ['.ejs', '.js', '.jsx', '.ts', '.tsx', '.html', '.css', '.scss']
    return renderExtensions.some(ext => filePath.endsWith(ext)) && 
           !filePath.includes('.min.')
  }

  /**
   * 获取模板渲染数据
   * @returns {Object} 模板数据
   */
  getTemplateData() {
    return {
      // 项目信息
      name: this.options.name,
      version: this.options.version || '0.1.0',
      
      // 配置信息
      config: this.options.config || {},
      
      // 插件数据
      plugins: this.plugins.map(p => ({
        name: p.name,
        options: p.options || {}
      })),
      
      // 当前时间
      date: new Date().toISOString(),
      
      // 工具函数
      upperFirst: (str) => str.charAt(0).toUpperCase() + str.slice(1),
      camelCase: (str) => str.replace(/-([a-z])/g, g => g[1].toUpperCase())
    }
  }

  /**
   * 注入代码
   * @returns {Promise<void>}
   */
  async injectCode() {
    // 遍历所有文件，注入相应的代码
    for (const [filePath, content] of Object.entries(this.files)) {
      if (typeof content === 'string') {
        // 注入imports
        const imports = this.getFileImports(filePath)
        if (imports.length > 0) {
          this.files[filePath] = this.injectImports(content, imports)
        }
        
        // 注入配置
        const injections = this.getFileInjections(filePath)
        if (injections.length > 0) {
          this.files[filePath] = this.injectConfig(content, injections)
        }
      }
    }
  }

  /**
   * 获取文件的导入语句
   * @param {string} filePath - 文件路径
   * @returns {Array} 导入语句数组
   */
  getFileImports(filePath) {
    const imports = []
    
    // 遍历所有插件的导入
    this.plugins.forEach(plugin => {
      if (plugin.imports && plugin.imports[filePath]) {
        imports.push(...plugin.imports[filePath])
      }
    })
    
    return [...new Set(imports)] // 去重
  }

  /**
   * 获取文件的配置注入
   * @param {string} filePath - 文件路径
   * @returns {Array} 配置注入数组
   */
  getFileInjections(filePath) {
    const injections = []
    
    // 遍历所有插件的配置注入
    this.plugins.forEach(plugin => {
      if (plugin.injections && plugin.injections[filePath]) {
        injections.push(...plugin.injections[filePath])
      }
    })
    
    return injections
  }

  /**
   * 注入导入语句
   * @param {string} content - 文件内容
   * @param {Array} imports - 导入语句数组
   * @returns {string} 处理后的内容
   */
  injectImports(content, imports) {
    if (imports.length === 0) return content
    
    const importLines = imports.map(imp => `import ${imp}`).join('\n')
    
    // 在文件开头插入导入语句
    if (content.includes('import') || content.includes('from')) {
      // 找到第一个import语句的位置
      const firstImportMatch = content.match(/import[\s\S]*?from[\s\S]*?['"`]/m)
      if (firstImportMatch) {
        const insertIndex = firstImportMatch.index
        return content.slice(0, insertIndex) + 
               importLines + '\n\n' + 
               content.slice(insertIndex)
      }
    }
    
    // 如果没有找到import，在文件开头添加
    return importLines + '\n\n' + content
  }

  /**
   * 注入配置
   * @param {string} content - 文件内容
   * @param {Array} injections - 配置注入数组
   * @returns {string} 处理后的内容
   */
  injectConfig(content, injections) {
    // 这里可以实现更复杂的配置注入逻辑
    // 例如：在Vue组件中添加配置选项
    
    for (const injection of injections) {
      if (injection.type === 'property' && injection.target) {
        // 添加属性到对象
        content = this.addPropertyToObject(content, injection)
      }
    }
    
    return content
  }

  /**
   * 向对象添加属性
   * @param {string} content - 文件内容
   * @param {Object} injection - 注入配置
   * @returns {string} 处理后的内容
   */
  addPropertyToObject(content, injection) {
    // 简单的属性注入逻辑
    // 在实际应用中，这里需要更复杂的AST操作
    const propertyLine = `  ${injection.key}: ${injection.value},`
    
    // 尝试找到对象定义的位置
    const objectMatch = content.match(new RegExp(`${injection.target}[\\s\\S]*?\\{([\\s\\S]*?)\\}`))
    if (objectMatch) {
      const objectBody = objectMatch[1]
      const insertIndex = objectMatch.index + objectMatch[0].indexOf('{') + 1
      
      return content.slice(0, insertIndex) + 
             '\n' + propertyLine + 
             content.slice(insertIndex)
    }
    
    return content
  }

  /**
   * 执行后处理
   * @returns {Promise<void>}
   */
  async postProcessFiles() {
    for (const postProcess of this.postProcessFilesCbs) {
      await postProcess(this.files)
    }
  }

  /**
   * 写入文件
   * @returns {Promise<void>}
   */
  async writeFiles() {
    logger.info('💾 写入文件到磁盘')
    
    for (const [filePath, content] of Object.entries(this.files)) {
      const fullPath = path.join(this.context, filePath)
      
      try {
        await fileSystem.ensureDir(path.dirname(fullPath))
        await fileSystem.writeFile(fullPath, content)
        this.filesModifyRecord.add(filePath)
      } catch (error) {
        logger.error(`文件写入失败: ${filePath}`, error.message)
        throw error
      }
    }
  }

  /**
   * 更新package.json
   * @returns {Promise<void>}
   */
  async updatePackageJson() {
    const pkgPath = path.join(this.context, 'package.json')
    
    // 合并package.json配置
    const currentPkg = await fs.readJson(pkgPath)
    const updatedPkg = { ...currentPkg, ...this.pkg }
    
    // 深度合并依赖
    updatedPkg.dependencies = { 
      ...currentPkg.dependencies, 
      ...this.pkg.dependencies 
    }
    updatedPkg.devDependencies = { 
      ...currentPkg.devDependencies, 
      ...this.pkg.devDependencies 
    }
    updatedPkg.scripts = { 
      ...currentPkg.scripts, 
      ...this.pkg.scripts 
    }
    
    await fileSystem.writeFile(pkgPath, JSON.stringify(updatedPkg, null, 2))
    this.files['package.json'] = JSON.stringify(updatedPkg, null, 2)
  }

  // ========== API方法 ==========

  /**
   * 扩展package.json
   * @param {Object} pkg - package.json扩展配置
   */
  extendPackage(pkg) {
    Object.assign(this.pkg, pkg)
    
    if (pkg.dependencies) {
      Object.assign(this.pkg.dependencies, pkg.dependencies)
    }
    
    if (pkg.devDependencies) {
      Object.assign(this.pkg.devDependencies, pkg.devDependencies)
    }
    
    if (pkg.scripts) {
      Object.assign(this.pkg.scripts, pkg.scripts)
    }
  }

  /**
   * 添加文件
   * @param {string} filePath - 文件路径
   * @param {string} content - 文件内容
   */
  addFile(filePath, content) {
    this.files[filePath] = content
  }

  /**
   * 添加文件中间件
   * @param {Function} middleware - 中间件函数
   */
  addFileMiddleware(middleware) {
    this.fileMiddlewares.push(middleware)
  }

  /**
   * 添加后处理回调
   * @param {Function} callback - 回调函数
   */
  addPostProcess(callback) {
    this.postProcessFilesCbs.push(callback)
  }

  /**
   * 添加导入语句
   * @param {string} filePath - 文件路径
   * @param {string} importStatement - 导入语句
   */
  addImport(filePath, importStatement) {
    if (!this.pluginAPI.imports[filePath]) {
      this.pluginAPI.imports[filePath] = []
    }
    this.pluginAPI.imports[filePath].push(importStatement)
  }

  /**
   * 添加配置注入
   * @param {string} filePath - 文件路径
   * @param {Object} injection - 注入配置
   */
  addInjection(filePath, injection) {
    if (!this.pluginAPI.injections[filePath]) {
      this.pluginAPI.injections[filePath] = []
    }
    this.pluginAPI.injections[filePath].push(injection)
  }
}

module.exports = Generator