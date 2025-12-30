/**
 * ESLint配置模块
 * 提供ESLint代码检查的交互式配置
 */

module.exports = function(cli) {
  return {
    id: 'eslint',
    name: 'ESLint',
    description: 'JavaScript代码检查工具，帮助发现代码错误和保持代码风格一致',
    prompts: [
      {
        type: 'confirm',
        name: 'useESLint',
        message: '是否使用ESLint?',
        default: true
      },
      {
        type: 'list',
        name: 'eslintConfig',
        message: '选择ESLint配置:',
        choices: [
          {
            name: '推荐配置 (recommended)',
            value: 'recommended',
            checked: true
          },
          {
            name: 'Vue推荐配置 (vue-recommended)',
            value: 'vue-recommended'
          },
          {
            name: 'React推荐配置 (react-recommended)',
            value: 'react-recommended'
          },
          {
            name: '标准配置 (standard)',
            value: 'standard'
          },
          {
            name: 'Airbnb配置 (airbnb)',
            value: 'airbnb'
          }
        ],
        when: answers => answers.useESLint
      },
      {
        type: 'confirm',
        name: 'eslintOnSave',
        message: '是否在保存时自动修复?',
        default: true,
        when: answers => answers.useESLint
      }
    ],
    onComplete(answers) {
      const config = {}
      
      if (answers.useESLint) {
        config.extends = [`eslint:${answers.eslintConfig}`]
        config.rules = {}
        config.env = {
          browser: true,
          node: true,
          es6: true
        }
        config.parserOptions = {
          ecmaVersion: 2020,
          sourceType: 'module'
        }
      }
      
      return config
    }
  }
}