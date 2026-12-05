import parser from '@typescript-eslint/parser';
import plugin from '@typescript-eslint/eslint-plugin';

export default [
  { ignores: ['dist/**', 'data/**'] },
  {
    files: ['src/**/*.ts'],
    languageOptions: { parser, parserOptions: { ecmaVersion: 'latest', sourceType: 'module' } },
    plugins: { '@typescript-eslint': plugin },
    rules: {
      ...plugin.configs.recommended.rules,
      'brace-style': ['error', '1tbs'],
      curly: ['error', 'all'],
      indent: ['error', 4, { SwitchCase: 1 }],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/database/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['pg', 'pg/**', 'drizzle-orm', 'drizzle-orm/**', '**/database/**', '!**/database/storage-provider.js'],
          message: 'Use storage from database/storage-provider.js to access persistence.',
        }],
      }],
    },
  },
];
