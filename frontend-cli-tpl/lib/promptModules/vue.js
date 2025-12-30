/**
 * Vue提示模块
 * 
 * 该模块定义了Vue项目的配置选项：
 * 1. Vue版本选择（Vue 2 / Vue 3）
 * 2. 路由配置
 * 3. 状态管理选择
 * 4. CSS预处理器
 * 
 * 开发指南：
 * - 实现标准化的prompt模块接口
 * - 提供合理的默认值
 * - 支持条件提示和依赖检查
 */

module.exports = function(cli) {
  // 注入功能特性
  cli.injectFeature({
    name: 'Vue.js',
    value: 'vue',
    description: '使用Vue.js框架构建用户界面',
    checked: false
  })

  // 条件提示 - Vue版本选择
  cli.injectPrompt({
    name: 'vueVersion',
    when: answers => answers.features.includes('vue'),
    type: 'list',
    message: '选择Vue.js版本:',
    choices: [
      { name: 'Vue 3 (Composition API)', value: 'vue3', checked: true },
      { name: 'Vue 2 (Options API)', value: 'vue2' }
    ],
    default: 'vue3'
  })

  // 条件提示 - 路由
  cli.injectPrompt({
    name: 'router',
    when: answers => answers.features.includes('vue'),
    type: 'confirm',
    message: '是否使用Vue Router?',
    default: false
  })

  // 条件提示 - 状态管理
  cli.injectPrompt({
    name: 'vuex',
    when: answers => answers.features.includes('vue') && answers.vueVersion === 'vue2',
    type: 'confirm',
    message: '是否使用Vuex状态管理?',
    default: false
  })

  // 条件提示 - Pinia状态管理 (Vue 3)
  cli.injectPrompt({
    name: 'pinia',
    when: answers => answers.features.includes('vue') && answers.vueVersion === 'vue3',
    type: 'confirm',
    message: '是否使用Pinia状态管理?',
    default: false
  })

  // 条件提示 - CSS预处理器
  cli.injectPrompt({
    name: 'cssPreprocessor',
    when: answers => answers.features.includes('vue'),
    type: 'list',
    message: '选择CSS预处理器:',
    choices: [
      { name: 'CSS', value: 'css', checked: true },
      { name: 'Sass/LESS', value: 'sass' },
      { name: 'SCSS/Sass', value: 'scss' },
      { name: 'LESS', value: 'less' },
      { name: 'Stylus', value: 'stylus' }
    ],
    default: 'css'
  })

  // 完成回调处理
  cli.onPromptComplete((answers, options) => {
    if (answers.features.includes('vue')) {
      // 基础Vue配置
      options.plugins['@frontend-cli/vue'] = {
        version: answers.vueVersion,
        cssPreprocessor: answers.cssPreprocessor
      }

      // 路由插件
      if (answers.router) {
        options.plugins['@frontend-cli/router'] = {}
      }

      // 状态管理插件
      if (answers.vuex) {
        options.plugins['@frontend-cli/vuex'] = {}
      } else if (answers.pinia) {
        options.plugins['@frontend-cli/pinia'] = {}
      }

      // 扩展package.json
      options.addDependencies({
        'vue': answers.vueVersion === 'vue3' ? '^3.0.0' : '^2.6.0'
      })

      // 添加构建脚本
      options.addScripts({
        'serve': 'vue-cli-service serve',
        'build': 'vue-cli-service build',
        'lint': 'vue-cli-service lint'
      })

      // 添加开发依赖
      options.addDevDependencies({
        '@vue/cli-service': '^5.0.0',
        '@vue/cli-plugin-babel': '^5.0.0'
      })

      // 路由依赖
      if (answers.router) {
        options.addDependencies({
          'vue-router': answers.vueVersion === 'vue3' ? '^4.0.0' : '^3.0.0'
        })
      }

      // 状态管理依赖
      if (answers.vuex) {
        options.addDependencies({
          'vuex': '^3.0.0'
        })
      } else if (answers.pinia) {
        options.addDependencies({
          'pinia': '^2.0.0'
        })
      }

      // CSS预处理器依赖
      if (answers.cssPreprocessor !== 'css') {
        const cssDeps = {
          'sass': 'sass-loader sass',
          'scss': 'sass-loader sass',
          'less': 'less less-loader',
          'stylus': 'stylus stylus-loader'
        }
        options.addDevDependencies({
          [cssDeps[answers.cssPreprocessor]]: 'latest'
        })
      }
    }
  })
}