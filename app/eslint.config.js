const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['android/**', 'ios/**', '.expo/**', 'src/data/database.types.ts'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      // The type check already catches a name that does not exist, and this one misreads re-exports.
      'import/namespace': 'off',
      'max-lines': ['error', 300],
      'max-params': ['error', 4],
      'max-depth': ['error', 3],
      complexity: ['error', 10],
      'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    // A screen or a part is mostly markup, so it gets more room.
    files: ['src/**/*.tsx'],
    // Branch counting is for logic. In markup every optional prop would count.
    rules: { complexity: 'off', 'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }] },
  },
  {
    // Short helpers that fill in sample data read better with plain arguments.
    files: ['src/features/preview/**'],
    rules: { 'max-params': 'off' },
  },
]);
