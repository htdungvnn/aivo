import { config } from '@aivo/eslint-config/base';

export default [
  ...config,
  {
    files: ['scripts/**/*.js'],
    languageOptions: {
      globals: {
        require: 'readonly',
        process: 'readonly',
        console: 'readonly',
      },
    },
  },
  {
    ignores: ['.expo/**', 'ios/**', 'dist/**', 'node_modules/**'],
  },
];
