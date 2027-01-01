// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);

// Resolve TypeScript source exports from pnpm workspace packages (e.g. @aivo/i18n).
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Metro's default resolver does not map NodeNext-style "./index.js" specifiers to
// TypeScript sources inside symlinked workspace packages. Try the matching .ts/.tsx
// source before falling back to the original specifier.
const relativeJsSpecifier = /^(\.{1,2}\/.*)\.js$/;
const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = defaultResolveRequest ?? context.resolveRequest;
  const resolveContext = defaultResolveRequest
    ? context
    : { ...context, resolveRequest: resolve };

  if (!relativeJsSpecifier.test(moduleName)) {
    return resolve(resolveContext, moduleName, platform);
  }

  const stem = moduleName.slice(0, -3);
  const tsCandidates = [`${stem}.ts`, `${stem}.tsx`];
  const errors = [];

  for (const candidate of tsCandidates) {
    try {
      return resolve(resolveContext, candidate, platform);
    } catch (error) {
      errors.push(error);
    }
  }

  try {
    return resolve(resolveContext, moduleName, platform);
  } catch {
    throw errors[0];
  }
};

module.exports = config;
