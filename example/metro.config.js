const path = require('node:path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const pingPackagePath = path.resolve(__dirname, '../react-native-ping');
const config = {
  watchFolders: [pingPackagePath],
  resolver: {
    nodeModulesPaths: [path.resolve(__dirname, 'node_modules')],
    extraNodeModules: {
      'react-native-ping': pingPackagePath,
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
