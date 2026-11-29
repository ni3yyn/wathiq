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
      // Catches lexical temporal-dead-zone references such as a Hook dependency
      // reading a const declared later in the same component.
      'no-use-before-define': ['error', { functions: false, classes: true, variables: true, ignoreAfterInitialization: true }],
    },
  },
]);
