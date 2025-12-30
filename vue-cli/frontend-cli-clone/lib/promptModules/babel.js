/**
 * Babel配置模块
 * 提供Babel编译器的交互式配置
 */

module.exports = function(cli) {
  return {
    id: 'babel',
    name: 'Babel',
    description: 'JavaScript编译器，转换现代JavaScript为向后兼容的版本',
    prompts: [
      {
        type: 'confirm',
        name: 'useBabel',
        message: '是否使用Babel?',
        default: true
      },
      {
        type: 'checkbox',
        name: 'babelPlugins',
        message: '选择Babel插件:',
        choices: [
          {
            name: 'ES6箭头函数转换 (transform-arrow-functions)',
            value: 'transform-arrow-functions',
            checked: true
          },
          {
            name: 'ES6类转换 (transform-classes)',
            value: 'transform-classes',
            checked: true
          },
          {
            name: 'ES6模块转换 (transform-modules)',
            value: 'transform-modules',
            checked: true
          },
          {
            name: '对象扩展运算符 (transform-object-rest-spread)',
            value: 'transform-object-rest-spread',
            checked: true
          },
          {
            name: '模板字符串 (transform-template-literals)',
            value: 'transform-template-literals',
            checked: true
          }
        ]
      }
    ],
    onComplete(answers) {
      const config = {}
      
      if (answers.useBabel) {
        config.presets = ['@babel/preset-env']
        config.plugins = []
        
        if (answers.babelPlugins) {
          config.plugins = answers.babelPlugins.map(plugin => `@babel/plugin-${plugin.replace('transform-', '')}`)
        }
      }
      
      return config
    }
  }
}