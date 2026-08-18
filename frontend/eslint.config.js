import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      // Unused values are almost always a mistake; SCREAMING_CASE names are
      // the documented exception for intentionally-unused constants.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],

      // Stray debug logging must not reach production. console.warn and
      // console.error remain available for genuine diagnostics.
      'no-console': ['warn', { allow: ['warn', 'error'] }],

      // Loose equality caused a real bug in the pagination controls.
      eqeqeq: ['error', 'always'],

      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'warn',
    },
  },
]);
