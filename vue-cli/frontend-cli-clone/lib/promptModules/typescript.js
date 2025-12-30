/**
 * TypeScript - TypeScript配置提示模块
 */

module.exports = function(cli) {
  return {
    id: 'typescript',
    name: 'TypeScript',
    description: '添加TypeScript支持',
    prompts: [
      {
        type: 'confirm',
        name: 'useTS',
        message: '是否使用TypeScript?',
        default: false
      }
    ],
    onComplete(answers) {
      if (!answers.useTS) {
        return {}
      }

      return {
        dependencies: {
          'typescript': '^4.0.0',
          'vue-class-component': '^7.0.0',
          'vue-property-decorator': '^8.0.0'
        },
        devDependencies: {
          'ts-loader': '^6.0.0',
          'vue-loader': '^16.0.0',
          '@typescript-eslint/eslint-plugin': '^4.0.0',
          '@typescript-eslint/parser': '^4.0.0'
        },
        files: {
          'tsconfig.json': {
            content: {
              "compilerOptions": {
                "target": "es5",
                "module": "esnext",
                "strict": true,
                "jsx": "preserve",
                "importHelpers": true,
                "moduleResolution": "node",
                "experimentalDecorators": true,
                "esModuleInterop": true,
                "allowSyntheticDefaultImports": true,
                "sourceMap": true,
                "baseUrl": ".",
                "paths": {
                  "@/*": ["src/*"]
                }
              },
              "include": [
                "src/**/*",
                "src/**/*.vue"
              ],
              "exclude": [
                "node_modules",
                "dist"
              ]
            }
          }
        }
      }
    }
  }
}