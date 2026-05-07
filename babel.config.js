module.exports = function(api) {
  api.cache(() => process.env.NODE_ENV);
  const isTest = process.env.NODE_ENV === 'test';
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // NativeWind uses a synchronous PostCSS call that breaks Jest's sync
      // Babel transform. Pure service/util tests never need style extraction.
      ...(isTest ? [] : ["nativewind/babel"]),
      ["module:react-native-dotenv", {
        "moduleName": "@env",
        "path": ".env",
        "blocklist": null,
        "allowlist": null,
        "safe": false,
        "allowUndefined": false
      }]
    ],
  };
};