/**
 * CSS配置模块
 * 提供CSS预处理器和样式的交互式配置
 */

module.exports = function(cli) {
  return {
    id: 'css',
    name: 'CSS',
    description: 'CSS样式处理，包括预处理器和后处理器配置',
    prompts: [
      {
        type: 'list',
        name: 'cssPreprocessor',
        message: '选择CSS预处理器:',
        choices: [
          {
            name: '无 (纯CSS)',
            value: 'none',
            checked: true
          },
          {
            name: 'Sass/SCSS',
            value: 'scss'
          },
          {
            name: 'Less',
            value: 'less'
          },
          {
            name: 'Stylus',
            value: 'stylus'
          }
        ]
      },
      {
        type: 'checkbox',
        name: 'cssFeatures',
        message: '选择CSS功能:',
        choices: [
          {
            name: 'CSS Modules',
            value: 'css-modules',
            checked: false
          },
          {
            name: 'PostCSS',
            value: 'postcss',
            checked: true
          },
          {
            name: 'Auto Prefix',
            value: 'autoprefixer',
            checked: true
          },
          {
            name: 'CSSnano (压缩)',
            value: 'cssnano',
            checked: true
          },
          {
            name: 'Tailwind CSS',
            value: 'tailwindcss',
            checked: false
          }
        ]
      },
      {
        type: 'confirm',
        name: 'useCSSReset',
        message: '是否使用CSS Reset?',
        default: true
      },
      {
        type: 'confirm',
        name: 'useNormalize',
        message: '是否使用Normalize.css?',
        default: false
      }
    ],
    onComplete(answers) {
      const config = {}
      
      // CSS预处理器配置
      if (answers.cssPreprocessor && answers.cssPreprocessor !== 'none') {
        config.cssPreprocessor = answers.cssPreprocessor
        
        switch (answers.cssPreprocessor) {
          case 'scss':
            config.devDependencies = {
              'sass': '^1.69.0'
            }
            break
          case 'less':
            config.devDependencies = {
              'less': '^4.2.0'
            }
            break
          case 'stylus':
            config.devDependencies = {
              'stylus': '^0.60.0'
            }
            break
        }
      }
      
      // CSS功能配置
      if (answers.cssFeatures && answers.cssFeatures.length > 0) {
        config.cssFeatures = answers.cssFeatures
        
        if (answers.cssFeatures.includes('postcss')) {
          config.postcss = {
            plugins: []
          }
          
          if (answers.cssFeatures.includes('autoprefixer')) {
            config.postcss.plugins.push('autoprefixer')
          }
          
          if (answers.cssFeatures.includes('cssnano')) {
            config.postcss.plugins.push('cssnano')
          }
        }
        
        if (answers.cssFeatures.includes('css-modules')) {
          config.cssModules = true
        }
        
        if (answers.cssFeatures.includes('tailwindcss')) {
          config.tailwindcss = {
            config: 'tailwind.config.js'
          }
          config.devDependencies = {
            ...config.devDependencies,
            'tailwindcss': '^3.3.0'
          }
        }
      }
      
      // CSS Reset配置
      if (answers.useCSSReset) {
        config.cssReset = 'normalize'
      }
      
      if (answers.useNormalize) {
        config.devDependencies = {
          ...config.devDependencies,
          'normalize.css': '^8.0.1'
        }
      }
      
      return config
    }
  }
}