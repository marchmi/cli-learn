/**
 * config - 配置管理工具
 */

const fs = require('fs-extra')
const path = require('path')

class ConfigManager {
  constructor() {
    this.configPath = path.join(process.cwd(), '.frontendrc')
    this.globalConfigPath = path.join(process.cwd(), '.frontendrc-global')
  }

  async get(key, defaultValue = null) {
    try {
      const config = await this.loadConfig()
      return config[key] || defaultValue
    } catch (error) {
      return defaultValue
    }
  }

  async set(key, value) {
    try {
      const config = await this.loadConfig()
      config[key] = value
      await this.saveConfig(config)
    } catch (error) {
      throw new Error(`设置配置失败: ${error.message}`)
    }
  }

  async delete(key) {
    try {
      const config = await this.loadConfig()
      delete config[key]
      await this.saveConfig(config)
    } catch (error) {
      throw new Error(`删除配置失败: ${error.message}`)
    }
  }

  async list() {
    try {
      return await this.loadConfig()
    } catch (error) {
      return {}
    }
  }

  async loadConfig() {
    if (await fs.pathExists(this.configPath)) {
      return await fs.readJSON(this.configPath)
    }
    return {}
  }

  async saveConfig(config) {
    await fs.writeJSON(this.configPath, config, { spaces: 2 })
  }
}

module.exports = new ConfigManager()