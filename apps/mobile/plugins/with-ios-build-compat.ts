import {
  createRunOncePlugin,
  withAppDelegate,
  withPodfile,
  type ConfigPlugin,
} from "expo/config-plugins";

const WORKLETS_STABLE_API_TARGET = "0.14.0";
const OBSOLETE_SOURCE_URL_OVERRIDE = `  override func sourceURL(for bridge: RCTBridge) -> URL? {
    // needed to return the correct URL for expo-dev-client.
    bridge.bundleURL ?? bundleURL()
  }

`;

/**
 * react-native-worklets 0.15 requires every native target that includes
 * `worklets/Compat/StableApi.h` to declare the C++ API level it was built against.
 * Expo SDK 58's `ExpoModulesWorkletsAdapter` pod does not declare it yet, so the
 * iOS device build fails compiling `ExpoWorkletsBridgeProvider.mm`.
 */
const withIosBuildCompat: ConfigPlugin = (config) => {
  config = withPodfile(config, (podfileConfig) => {
    const contents = podfileConfig.modResults.contents;

    if (!contents.includes("post_install do |installer|")) {
      throw new Error(
        "withIosBuildCompat: expected a Podfile post_install hook from Expo prebuild",
      );
    }

    if (contents.includes("WORKLETS_STABLE_API_TARGET")) {
      return podfileConfig;
    }

    podfileConfig.modResults.contents = contents.replace(
      /post_install do \|installer\|\n/,
      `post_install do |installer|\n` +
        `    # react-native-worklets 0.15 requires an explicit SemVer C++ API target.\n` +
        `    # Expo SDK 58's ExpoModulesWorkletsAdapter compiles ExpoWorkletsBridgeProvider.mm\n` +
        `    # without this flag, so declare the same 0.14.0 target used by RNWorklets.\n` +
        `    installer.pods_project.targets.each do |target|\n` +
        `      next unless target.name == 'ExpoModulesWorkletsAdapter'\n` +
        `      target.build_configurations.each do |config|\n` +
        `        flags = config.build_settings['OTHER_CFLAGS'] || '$(inherited) '\n` +
        `        unless flags.include?('WORKLETS_STABLE_API_TARGET')\n` +
        `          config.build_settings['OTHER_CFLAGS'] = flags + ' -DWORKLETS_STABLE_API_TARGET=\\"${WORKLETS_STABLE_API_TARGET}\\"'\n` +
        `        end\n` +
        `      end\n` +
        `    end\n\n`,
    );

    return podfileConfig;
  });

  // Expo SDK 58 templates still emit this override, which was removed in newer
  // Expo templates because RCTBridgeDelegate no longer declares sourceURL(for:)
  // on React Native 0.89 / Xcode 27.
  return withAppDelegate(config, (appDelegateConfig) => {
    if (appDelegateConfig.modResults.language !== "swift") {
      return appDelegateConfig;
    }

    appDelegateConfig.modResults.contents =
      appDelegateConfig.modResults.contents.replace(
        OBSOLETE_SOURCE_URL_OVERRIDE,
        "",
      );

    return appDelegateConfig;
  });
};

export default createRunOncePlugin(
  withIosBuildCompat,
  "with-ios-build-compat",
  "1.0.0",
);
