// @ts-check
import { defineConfig } from 'eslint/config';
import { angularConfig } from '@redakas/eslint-config/angular';
import { testingConfig } from '@redakas/eslint-config/testing';

export default defineConfig([
  ...angularConfig({
    tsconfigRootDir: import.meta.dirname,
    prefix: 'app',
    ignores: [], // generated files, such as OpenAPI types
  }),
  ...testingConfig(),
  // the project's own rules
]);
