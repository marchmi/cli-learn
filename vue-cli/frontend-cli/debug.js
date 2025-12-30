console.log('开始调试...')

try {
  console.log('加载 commander...')
  const program = require('commander')
  console.log('✅ commander 加载成功')

  console.log('加载 chalk...')
  const chalk = require('chalk')
  console.log('✅ chalk 加载成功')

  console.log('加载 package.json...')
  const { version, description } = require('./package.json')
  console.log('✅ package.json 加载成功', { version, description })

  console.log('尝试创建 program...')
  program
    .name('frontend')
    .description(description)
    .version(version)
  console.log('✅ program 创建成功')

  console.log('尝试加载命令模块...')
  const createCommand = require('./lib/commands/create')
  console.log('✅ createCommand 加载成功')

  console.log('调试完成')
} catch (error) {
  console.error('❌ 错误:', error.message)
  console.error('堆栈:', error.stack)
}