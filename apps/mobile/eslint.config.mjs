import { config } from '@aivo/eslint-config/base';

export default [
  ...config,
  {
    files: ['scripts/**/*.js', 'metro.config.js'],
    languageOptions: {
      globals: {
        require: 'readonly',
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
        module: 'readonly',
      },
    },
  },
  {
    ignores: ['.expo/**', 'ios/**', 'dist/**', 'node_modules/**'],
  },
];
