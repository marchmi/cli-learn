/**
 * PWA配置模块
 * 提供Progressive Web App的交互式配置
 */

module.exports = function(cli) {
  return {
    id: 'pwa',
    name: 'PWA',
    description: 'Progressive Web App支持，提供离线功能和原生应用体验',
    prompts: [
      {
        type: 'confirm',
        name: 'usePWA',
        message: '是否使用PWA?',
        default: false
      },
      {
        type: 'input',
        name: 'pwaName',
        message: '应用名称:',
        default: 'My PWA App',
        when: answers => answers.usePWA
      },
      {
        type: 'input',
        name: 'pwaShortName',
        message: '应用短名称:',
        default: 'PWA App',
        when: answers => answers.usePWA
      },
      {
        type: 'input',
        name: 'pwaDescription',
        message: '应用描述:',
        default: 'A Progressive Web App',
        when: answers => answers.usePWA
      },
      {
        type: 'confirm',
        name: 'pwaBackgroundColor',
        message: '是否自定义背景颜色?',
        default: false,
        when: answers => answers.usePWA
      },
      {
        type: 'input',
        name: 'pwaThemeColor',
        message: '主题颜色 (十六进制):',
        default: '#000000',
        when: answers => answers.usePWA
      },
      {
        type: 'checkbox',
        name: 'pwaFeatures',
        message: '选择PWA功能:',
        choices: [
          {
            name: 'Service Worker',
            value: 'service-worker',
            checked: true
          },
          {
            name: 'Web App Manifest',
            value: 'manifest',
            checked: true
          },
          {
            name: '离线缓存',
            value: 'offline-cache',
            checked: true
          },
          {
            name: '安装提示',
            value: 'install-prompt',
            checked: true
          }
        ],
        when: answers => answers.usePWA
      }
    ],
    onComplete(answers) {
      const config = {}
      
      if (answers.usePWA) {
        config.devDependencies = {
          'workbox-webpack-plugin': '^7.0.0'
        }
        
        config.pwa = {
          name: answers.pwaName,
          shortName: answers.pwaShortName,
          description: answers.pwaDescription,
          themeColor: answers.pwaThemeColor,
          msTileColor: answers.pwaThemeColor,
          appleMobileWebAppCapable: 'yes',
          appleMobileWebAppStatusBarStyle: 'black'
        }
        
        if (answers.pwaFeatures && answers.pwaFeatures.length > 0) {
          config.pwa.features = answers.pwaFeatures
        }
      }
      
      return config
    }
  }
}