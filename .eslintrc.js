module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    {
      // Node-skript i scripts/ som ES-moduler (import.meta).
      files: ['*.mjs'],
      parser: 'espree',
      parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
      env: { node: true, es2022: true },
    },
  ],
};
