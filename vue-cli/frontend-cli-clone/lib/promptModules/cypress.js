/**
 * Cypress配置模块
 * 提供Cypress端到端测试框架的交互式配置
 */

module.exports = function(cli) {
  return {
    id: 'cypress',
    name: 'Cypress',
    description: '现代化的前端测试框架，提供快速、简单的端到端测试',
    prompts: [
      {
        type: 'confirm',
        name: 'useCypress',
        message: '是否使用Cypress?',
        default: false
      },
      {
        type: 'confirm',
        name: 'cypressSupport',
        message: '是否安装Cypress支持文件?',
        default: true,
        when: answers => answers.useCypress
      },
      {
        type: 'confirm',
        name: 'cypressVideo',
        message: '是否录制测试视频?',
        default: false,
        when: answers => answers.useCypress
      },
      {
        type: 'confirm',
        name: 'cypressScreenshots',
        message: '是否在测试失败时截图?',
        default: true,
        when: answers => answers.useCypress
      }
    ],
    onComplete(answers) {
      const config = {}
      
      if (answers.useCypress) {
        config.devDependencies = {
          cypress: '^13.0.0'
        }
        
        if (answers.cypressSupport) {
          config.scripts = {
            'cypress:open': 'cypress open',
            'cypress:run': 'cypress run'
          }
          
          // Cypress配置
          config.cypress = {
            video: answers.cypressVideo,
            screenshotOnRunFailure: answers.cypressScreenshots,
            integrationFolder: 'cypress/integration',
            supportFile: 'cypress/support/index.js',
            fixturesFolder: 'cypress/fixtures'
          }
        }
      }
      
      return config
    }
  }
}