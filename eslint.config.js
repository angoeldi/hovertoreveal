const js = require('@eslint/js');
const globals = require('globals');
const jsdoc = require('eslint-plugin-jsdoc');

module.exports = [
  { ignores: ['dist/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'commonjs',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
    plugins: { jsdoc },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      'no-undef': 'error',
      eqeqeq: 'error',
      'jsdoc/require-jsdoc': ['warn', { publicOnly: true }],
    },
  },
  {
    files: ['static/**/*.{js,mjs}'],
    languageOptions: { sourceType: 'module' },
  },
];
