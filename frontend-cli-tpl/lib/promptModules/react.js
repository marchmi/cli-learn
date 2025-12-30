/**
 * React提示模块
 * 
 * 该模块定义了React项目的配置选项：
 * 1. React版本选择
 * 2. 路由配置
 * 3. 状态管理选择
 * 4. CSS方案选择
 * 5. 单元测试框架
 * 
 * 开发指南：
 * - 实现标准化的prompt模块接口
 * - 提供合理的默认值和推荐选项
 * - 支持条件提示和依赖检查
 */

module.exports = function(cli) {
  // 注入功能特性
  cli.injectFeature({
    name: 'React',
    value: 'react',
    description: '使用React框架构建用户界面',
    checked: true
  })

  // 条件提示 - React版本
  cli.injectPrompt({
    name: 'reactVersion',
    when: answers => answers.features.includes('react'),
    type: 'list',
    message: '选择React版本:',
    choices: [
      { name: 'React 18', value: 'react18', checked: true },
      { name: 'React 17', value: 'react17' }
    ],
    default: 'react18'
  })

  // 条件提示 - 路由
  cli.injectPrompt({
    name: 'router',
    when: answers => answers.features.includes('react'),
    type: 'confirm',
    message: '是否使用React Router?',
    default: true
  })

  // 条件提示 - 状态管理
  cli.injectPrompt({
    name: 'stateManagement',
    when: answers => answers.features.includes('react'),
    type: 'list',
    message: '选择状态管理方案:',
    choices: [
      { name: 'React Context API', value: 'context', checked: true },
      { name: 'Redux Toolkit', value: 'redux' },
      { name: 'MobX', value: 'mobx' },
      { name: 'Zustand', value: 'zustand' },
      { name: '不安装状态管理', value: 'none' }
    ],
    default: 'context'
  })

  // 条件提示 - CSS方案
  cli.injectPrompt({
    name: 'cssSolution',
    when: answers => answers.features.includes('react'),
    type: 'list',
    message: '选择CSS解决方案:',
    choices: [
      { name: 'CSS Modules', value: 'css-modules', checked: true },
      { name: 'Styled Components', value: 'styled-components' },
      { name: 'Emotion', value: 'emotion' },
      { name: 'Tailwind CSS', value: 'tailwind' },
      { name: 'Plain CSS', value: 'css' }
    ],
    default: 'css-modules'
  })

  // 条件提示 - 测试框架
  cli.injectPrompt({
    name: 'testing',
    when: answers => answers.features.includes('react'),
    type: 'list',
    message: '选择测试框架:',
    choices: [
      { name: 'Jest + React Testing Library', value: 'jest-rtl', checked: true },
      { name: 'Jest + Enzyme', value: 'jest-enzyme' },
      { name: 'Vitest + React Testing Library', value: 'vitest-rtl' },
      { name: '不配置测试', value: 'none' }
    ],
    default: 'jest-rtl'
  })

  // 条件提示 - 包管理器偏好
  cli.injectPrompt({
    name: 'packageManager',
    when: answers => answers.features.includes('react'),
    type: 'list',
    message: '选择包管理器:',
    choices: [
      { name: 'npm', value: 'npm', checked: true },
      { name: 'yarn', value: 'yarn' },
      { name: 'pnpm', value: 'pnpm' }
    ],
    default: 'npm'
  })

  // 完成回调处理
  cli.onPromptComplete((answers, options) => {
    if (answers.features.includes('react')) {
      // 基础React配置
      options.plugins['@frontend-cli/react'] = {
        version: answers.reactVersion,
        cssSolution: answers.cssSolution
      }

      // 路由插件
      if (answers.router) {
        options.plugins['@frontend-cli/router'] = {}
      }

      // 状态管理插件
      if (answers.stateManagement !== 'none') {
        const statePlugin = {
          'redux': '@frontend-cli/redux',
          'mobx': '@frontend-cli/mobx',
          'zustand': '@frontend-cli/zustand'
        }
        
        const pluginName = statePlugin[answers.stateManagement]
        if (pluginName) {
          options.plugins[pluginName] = {}
        }
      }

      // 测试插件
      if (answers.testing !== 'none') {
        const testingPlugin = {
          'jest-rtl': '@frontend-cli/jest-rtl',
          'jest-enzyme': '@frontend-cli/jest-enzyme',
          'vitest-rtl': '@frontend-cli/vitest-rtl'
        }
        
        const pluginName = testingPlugin[answers.testing]
        if (pluginName) {
          options.plugins[pluginName] = {}
        }
      }

      // 基础依赖
      options.addDependencies({
        'react': answers.reactVersion === 'react18' ? '^18.0.0' : '^17.0.0',
        'react-dom': answers.reactVersion === 'react18' ? '^18.0.0' : '^17.0.0'
      })

      // 开发依赖
      options.addDevDependencies({
        '@types/react': '^18.0.0',
        '@types/react-dom': '^18.0.0',
        'react-scripts': '^5.0.0'
      })

      // 路由依赖
      if (answers.router) {
        options.addDependencies({
          'react-router-dom': '^6.0.0'
        })
      }

      // 状态管理依赖
      if (answers.stateManagement === 'redux') {
        options.addDependencies({
          '@reduxjs/toolkit': '^1.8.0',
          'react-redux': '^8.0.0'
        })
      } else if (answers.stateManagement === 'mobx') {
        options.addDependencies({
          'mobx': '^6.0.0',
          'mobx-react-lite': '^4.0.0'
        })
      } else if (answers.stateManagement === 'zustand') {
        options.addDependencies({
          'zustand': '^4.0.0'
        })
      }

      // CSS解决方案依赖
      if (answers.cssSolution === 'styled-components') {
        options.addDependencies({
          'styled-components': '^5.0.0'
        })
        options.addDevDependencies({
          '@types/styled-components': '^5.0.0'
        })
      } else if (answers.cssSolution === 'emotion') {
        options.addDependencies({
          '@emotion/react': '^11.0.0',
          '@emotion/styled': '^11.0.0'
        })
      } else if (answers.cssSolution === 'tailwind') {
        options.addDevDependencies({
          'tailwindcss': '^3.0.0',
          'autoprefixer': '^10.0.0',
          'postcss': '^8.0.0'
        })
      }

      // 测试依赖
      if (answers.testing === 'jest-rtl') {
        options.addDevDependencies({
          '@testing-library/react': '^13.0.0',
          '@testing-library/jest-dom': '^5.0.0',
          '@testing-library/user-event': '^14.0.0',
          'jest': '^27.0.0',
          'jest-environment-jsdom': '^27.0.0'
        })
      } else if (answers.testing === 'jest-enzyme') {
        options.addDevDependencies({
          'enzyme': '^3.11.0',
          'enzyme-adapter-react-16': '^1.15.0',
          '@testing-library/react': '^13.0.0',
          'jest': '^27.0.0'
        })
      } else if (answers.testing === 'vitest-rtl') {
        options.addDevDependencies({
          'vitest': '^0.24.0',
          '@testing-library/react': '^13.0.0',
          '@testing-library/jest-dom': '^5.0.0',
          'jsdom': '^20.0.0'
        })
      }

      // 构建脚本
      options.addScripts({
        'start': 'react-scripts start',
        'build': 'react-scripts build',
        'test': 'react-scripts test',
        'eject': 'react-scripts eject'
      })

      // CSS配置
      if (answers.cssSolution === 'tailwind') {
        options.addFile('tailwind.config.js', `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`)
        
        options.addFile('postcss.config.js', `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`)
      }
    }
  })
}