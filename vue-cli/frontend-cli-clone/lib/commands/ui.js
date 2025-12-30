/**
 * UICommand - 图形界面命令
 * 
 * 命令格式：
 *   frontend ui [options]
 *   fu [options]
 * 
 * 选项：
 *   --port <port>     指定端口
 *   --host <host>     指定主机
 */

const path = require('path')
const express = require('express')
const http = require('http')
const chalk = require('chalk')
const open = require('open')

const logger = require('../utils/logger')

module.exports = function(program) {
  program
    .command('ui')
    .description('启动图形界面')
    .option('-p, --port <port>', '指定端口', '8080')
    .option('-h, --host <host>', '指定主机', 'localhost')
    .action(startUI)
}

/**
 * 启动图形界面
 * @param {Object} options - 命令行选项
 */
async function startUI(options) {
  try {
    console.log(chalk.bold('\n🚀 启动Frontend CLI图形界面'))
    console.log(chalk.dim(`端口: ${options.port}, 主机: ${options.host}`))

    // 创建Express应用
    const app = express()
    const server = http.createServer(app)
    
    // 设置路由
    app.get('/', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Frontend CLI</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f5f5f5;
            }
            .container {
              max-width: 1200px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background-color: #2c3e50;
              color: white;
              padding: 20px;
              text-align: center;
            }
            .card {
              background-color: white;
              border-radius: 5px;
              padding: 20px;
              margin: 20px 0;
              box-shadow: 0 2px 5px rgba(0,0,0,0.1);
            }
            .button {
              display: inline-block;
              padding: 10px 20px;
              background-color: #3498db;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin: 5px;
            }
            .button:hover {
              background-color: #2980b9;
            }
            pre {
              background-color: #f8f8f8;
              padding: 10px;
              border-radius: 3px;
              overflow-x: auto;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Frontend CLI</h1>
            <p>现代化的前端项目脚手架工具</p>
          </div>
          <div class="container">
            <div class="card">
              <h2>🚀 快速开始</h2>
              <p>使用以下命令创建新项目:</p>
              <pre><code>frontend create my-project</code></pre>
              <a href="#" class="button">查看文档</a>
              <a href="#" class="button">GitHub</a>
            </div>
            
            <div class="card">
              <h2>📦 常用命令</h2>
              <ul>
                <li><strong>frontend create &lt;name&gt;</strong> - 创建新项目</li>
                <li><strong>frontend add &lt;plugin&gt;</strong> - 添加插件</li>
                <li><strong>frontend inspect</strong> - 检查项目配置</li>
                <li><strong>frontend invoke &lt;plugin&gt;</strong> - 调用插件</li>
              </ul>
            </div>
            
            <div class="card">
              <h2>🔌 支持的插件</h2>
              <p>Frontend CLI支持多种插件来扩展功能:</p>
              <ul>
                <li>Vue Router</li>
                <li>Vuex/Pinia</li>
                <li>TypeScript</li>
                <li>ESLint</li>
                <li>Jest</li>
                <li>Cypress</li>
              </ul>
            </div>
            
            <div class="card">
              <h2>🛠️ 项目设置</h2>
              <p>当前项目: ${path.basename(process.cwd())}</p>
              <p>Node.js版本: ${process.version}</p>
              <a href="/api/info" class="button">查看详细信息</a>
            </div>
          </div>
        </body>
        </html>
      `)
    })
    
    // API路由
    app.get('/api/info', (req, res) => {
      res.json({
        project: path.basename(process.cwd()),
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        uptime: process.uptime(),
        memory: process.memoryUsage()
      })
    })
    
    // 启动服务器
    server.listen(options.port, options.host, () => {
      const url = `http://${options.host}:${options.port}`
      console.log(chalk.green(`✅ 界面已启动: ${url}`))
      console.log(chalk.dim('按 Ctrl+C 退出'))
      
      // 自动打开浏览器
      setTimeout(() => {
        open(url).catch(() => {
          console.log(chalk.yellow('⚠️ 无法自动打开浏览器，请手动访问'))
        })
      }, 1000)
    })
    
    // 优雅关闭
    process.on('SIGINT', () => {
      console.log(chalk.yellow('\n正在关闭服务器...'))
      server.close(() => {
        console.log(chalk.green('服务器已关闭'))
        process.exit(0)
      })
    })
    
  } catch (error) {
    logger.error(`启动界面失败: ${error.message}`)
    process.exit(1)
  }
}