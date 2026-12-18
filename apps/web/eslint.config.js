import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: { react: { version: '18.3' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react/jsx-no-target-blank': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    ignores: ['src/modules/smart-community/**', 'src/shared/components/AppImage/index.jsx'],
    rules: {
      'no-restricted-syntax': ['error',
        { selector: "JSXOpeningElement[name.name='img']", message: '请使用共享组件 AppImage。' },
        {
          selector: 'Property:matches([key.name=/^background(Image|Size|Position[XY]?)?$/], [key.value=/^background(Image|Size|Position[XY]?)?$/])',
          message: '背景样式请写入 CSS，动态图片使用 imageBackground 传入 CSS 变量。',
        },
      ],
      'no-restricted-imports': ['error', { patterns: [{
        group: ['**/prisma/seed/assets/**', '**/references/**'],
        message: '业务图片请通过共享图片工具读取，禁止打包种子资源和参考图。',
      }] }],
    },
  },
]
