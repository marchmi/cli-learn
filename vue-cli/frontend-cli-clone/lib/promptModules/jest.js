/**
 * Jest配置模块
 * 提供Jest单元测试框架的交互式配置
 */

module.exports = function(cli) {
  return {
    id: 'jest',
    name: 'Jest',
    description: 'JavaScript测试框架，提供全面的测试解决方案',
    prompts: [
      {
        type: 'confirm',
        name: 'useJest',
        message: '是否使用Jest?',
        default: false
      },
      {
        type: 'confirm',
        name: 'jestCoverage',
        message: '是否启用代码覆盖率?',
        default: true,
        when: answers => answers.useJest
      },
      {
        type: 'checkbox',
        name: 'jestFeatures',
        message: '选择Jest功能:',
        choices: [
          {
            name: '快照测试 (Snapshot Testing)',
            value: 'snapshot',
            checked: true
          },
          {
            name: '模拟 (Mocking)',
            value: 'mocking',
            checked: true
          },
          {
            name: '异步测试 (Async Testing)',
            value: 'async',
            checked: true
          },
          {
            name: '代码覆盖率阈值 (Coverage Thresholds)',
            value: 'coverage-thresholds',
            checked: false
          }
        ],
        when: answers => answers.useJest
      }
    ],
    onComplete(answers) {
      const config = {}
      
      if (answers.useJest) {
        config.testEnvironment = 'jsdom'
        config.testMatch = ['**/tests/unit/**/*.spec.js']
        config.setupFilesAfterEnv = ['<rootDir>/tests/setup.js']
        
        if (answers.jestCoverage) {
          config.collectCoverage = true
          config.coverageDirectory = 'coverage'
          config.coverageReporters = ['text', 'lcov', 'html']
          config.coverageThreshold = {
            global: {
              branches: 80,
              functions: 80,
              lines: 80,
              statements: 80
            }
          }
        }
        
        if (answers.jestFeatures) {
          config.testEnvironmentOptions = {
            customExportConditions: ['node', 'node-addons']
          }
        }
      }
      
      return config
    }
  }
}