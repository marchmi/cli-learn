/**
 * fileSystem - 文件系统工具
 */

const fs = require('fs-extra')
const path = require('path')

class FileSystem {
  /**
   * 检查文件或目录是否存在
   * @param {string} filePath - 文件路径
   * @returns {Promise<boolean>}
   */
  async exists(filePath) {
    return await fs.pathExists(filePath)
  }

  /**
   * 读取文件内容
   * @param {string} filePath - 文件路径
   * @returns {Promise<string>}
   */
  async readFile(filePath) {
    return await fs.readFile(filePath, 'utf8')
  }

  /**
   * 写入文件
   * @param {string} filePath - 文件路径
   * @param {string} content - 文件内容
   * @returns {Promise<void>}
   */
  async writeFile(filePath, content) {
    await fs.writeFile(filePath, content, 'utf8')
  }

  /**
   * 创建目录
   * @param {string} dirPath - 目录路径
   * @returns {Promise<void>}
   */
  async mkdir(dirPath) {
    await fs.mkdirp(dirPath)
  }

  /**
   * 复制文件或目录
   * @param {string} src - 源路径
   * @param {string} dest - 目标路径
   * @returns {Promise<void>}
   */
  async copy(src, dest) {
    await fs.copy(src, dest)
  }

  /**
   * 删除文件或目录
   * @param {string} filePath - 文件路径
   * @returns {Promise<void>}
   */
  async remove(filePath) {
    await fs.remove(filePath)
  }

  /**
   * 读取目录内容
   * @param {string} dirPath - 目录路径
   * @returns {Promise<string[]>}
   */
  async readdir(dirPath) {
    return await fs.readdir(dirPath)
  }

  /**
   * 获取文件信息
   * @param {string} filePath - 文件路径
   * @returns {Promise<Object>}
   */
  async stat(filePath) {
    return await fs.stat(filePath)
  }
}

module.exports = new FileSystem()