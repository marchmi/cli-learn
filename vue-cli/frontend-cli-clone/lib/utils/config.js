/**
 * config.js - 配置管理工具
 * 
 * 负责：
 * 1. 项目配置文件读取和写入
 * 2. 默认配置管理
 * 3. 配置验证和合并
 * 4. 环境变量处理
 */

const path = require('path')
const fs = require('fs-extra')
const os = require('os')

class Config {
  constructor() {
    this.defaultConfig = {
      // 项目基础配置
      projectName: '',
      packageName: '',
      version: '1.0.0',
      description: '',
      
      // 技术栈配置
      framework: 'vue',
      language: 'javascript',
      useTypeScript: false,
      useCSS: 'less',
      
      // 功能模块配置
      useRouter: false,
      useStateManagement: false,
      stateManagementType: '',
      useTesting: false,
      testingFramework: '',
      
      // 开发工具配置
      useESLint: true,
      usePrettier: true,
      useGit: true,
      
      // 包管理配置
      packageManager: 'npm',
      
      // 高级配置
      plugins: [],
      presets: {},
      buildTool: 'webpack',
      
      // 元数据
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    }
    
    this.configCache = new Map()
  }

  /**
   * 获取默认配置
   * @param {string} type - 配置类型
   * @returns {object} 默认配置对象
   */
  getDefaultConfig(type = 'project') {
    return { ...this.defaultConfig }
  }

  /**
   * 加载配置文件
   * @param {string} projectPath - 项目路径
   * @param {string} configFileName - 配置文件名称
   * @returns {object} 配置对象
   */
  async loadConfig(projectPath, configFileName = 'frontend.config.js') {
    if (!projectPath) {
      throw new Error('项目路径不能为空')
    }

    const configPath = path.join(projectPath, configFileName)
    
    try {
      if (await fs.pathExists(configPath)) {
        const configContent = await fs.readFile(configPath, 'utf8')
        
        // 简单的配置解析（避免eval安全风险）
        const configModule = require(configPath)
        return configModule.default || configModule
      }
    } catch (error) {
      console.warn(`配置文件加载失败: ${configPath}`, error.message)
    }

    // 返回默认配置
    return this.getDefaultConfig()
  }

  /**
   * 保存配置文件
   * @param {string} projectPath - 项目路径
   * @param {object} config - 配置对象
   * @param {string} configFileName - 配置文件名称
   */
  async saveConfig(projectPath, config, configFileName = 'frontend.config.js') {
    if (!projectPath) {
      throw new Error('项目路径不能为空')
    }

    const configPath = path.join(projectPath, configFileName)
    const configDir = path.dirname(configPath)

    try {
      await fs.ensureDir(configDir)
      
      const configContent = this.generateConfigFile(config)
      await fs.writeFile(configPath, configContent, 'utf8')
      
      console.log(`配置文件已保存: ${configPath}`)
    } catch (error) {
      throw new Error(`配置文件保存失败: ${error.message}`)
    }
  }

  /**
   * 生成配置文件内容
   * @param {object} config - 配置对象
   * @returns {string} 配置文件内容
   */
  generateConfigFile(config) {
    const configStr = JSON.stringify(config, null, 2)
    return `module.exports = ${configStr}`
  }

  /**
   * 合并配置
   * @param {object} target - 目标配置
   * @param {object} source - 源配置
   * @returns {object} 合并后的配置
   */
  mergeConfig(target, source) {
    if (!target) return { ...source }
    if (!source) return { ...target }

    const result = { ...target }
    
    for (const key in source) {
      if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.mergeConfig(result[key], source[key])
      } else {
        result[key] = source[key]
      }
    }
    
    return result
  }

  /**
   * 验证配置
   * @param {object} config - 配置对象
   * @returns {object} 验证结果
   */
  validateConfig(config) {
    const errors = []
    const warnings = []

    // 必填字段验证
    if (!config.projectName || config.projectName.trim() === '') {
      errors.push('项目名称不能为空')
    }

    if (!config.packageName || config.packageName.trim() === '') {
      errors.push('包名称不能为空')
    }

    // 包名称格式验证
    if (config.packageName && !/^[a-z0-9-_.]+$/.test(config.packageName)) {
      errors.push('包名称只能包含小写字母、数字、连字符、下划线和点')
    }

    // 版本号格式验证
    if (config.version && !/^\d+\.\d+\.\d+/.test(config.version)) {
      warnings.push('版本号格式不符合语义化版本规范')
    }

    // 框架验证
    const validFrameworks = ['vue', 'react', 'angular']
    if (config.framework && !validFrameworks.includes(config.framework)) {
      errors.push(`框架必须是以下之一: ${validFrameworks.join(', ')}`)
    }

    // 包管理器验证
    const validPackageManagers = ['npm', 'yarn', 'pnpm']
    if (config.packageManager && !validPackageManagers.includes(config.packageManager)) {
      errors.push(`包管理器必须是以下之一: ${validPackageManagers.join(', ')}`)
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }

  /**
   * 获取环境配置
   * @param {string} env - 环境名称
   * @returns {object} 环境配置
   */
  getEnvConfig(env = 'development') {
    const baseConfig = this.getDefaultConfig()
    
    switch (env) {
      case 'production':
        return {
          ...baseConfig,
          useESLint: true,
          usePrettier: true,
          // 生产环境特定配置
        }
      case 'development':
      default:
        return {
          ...baseConfig,
          useESLint: true,
          usePrettier: true,
          // 开发环境特定配置
        }
    }
  }

  /**
   * 清理配置缓存
   */
  clearCache() {
    this.configCache.clear()
  }

  /**
   * 获取配置模式
   * @returns {object} 配置模式
   */
  getSchema() {
    return {
      type: 'object',
      properties: {
        projectName: { type: 'string', minLength: 1 },
        packageName: { type: 'string', pattern: '^[a-z0-9-_.]+$' },
        version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+' },
        framework: { type: 'string', enum: ['vue', 'react', 'angular'] },
        packageManager: { type: 'string', enum: ['npm', 'yarn', 'pnpm'] },
        language: { type: 'string', enum: ['javascript', 'typescript'] },
        useTypeScript: { type: 'boolean' },
        useRouter: { type: 'boolean' },
        useStateManagement: { type: 'boolean' },
        useTesting: { type: 'boolean' }
      }
    }
  }
}

module.exports = new Config()