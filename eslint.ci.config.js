import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';

// Deployment gate: parse every JavaScript/JSX file and reject unresolved identifiers.
// The repository's broader interactive lint rules remain available through `yarn lint`.
export default defineConfig([
  globalIgnores(['dist/**', 'node_modules/**', 'android/**', 'ios/**']),
  {
    files: ['**/*.{js,jsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        gtag: 'readonly',
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      'no-undef': 'error',
    },
  },
  {
    // Shop components get an explicit temporal-dead-zone check. The same rule
    // across legacy pages flags deferred callbacks that are declared later,
    // so keep this focused on the code path where the runtime TDZ was found.
    files: ['src/components/shop/**/*.{js,jsx}'],
    rules: {
      'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
    },
  },
]);
