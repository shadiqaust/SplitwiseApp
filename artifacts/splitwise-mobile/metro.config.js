const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch all workspace source files so Metro picks up changes in shared libs.
config.watchFolders = [workspaceRoot];

// Let Metro find packages in both the app and the monorepo root.
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// Force a single canonical copy of React across every workspace package.
// Without this pnpm's virtual store can surface a second React instance,
// causing "Invalid hook call / useMemoCache is null" on Expo web when
// shared libs like api-client-react are compiled by the React Compiler.
config.resolver.extraNodeModules = {
  react: path.resolve(projectRoot, "node_modules/react"),
  "react-dom": path.resolve(projectRoot, "node_modules/react-dom"),
  "react-native": path.resolve(projectRoot, "node_modules/react-native"),
};

module.exports = config;
