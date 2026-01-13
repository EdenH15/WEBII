module.exports = {
  preset: "jest-expo",

  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": "babel-jest",
  },

  setupFilesAfterEnv: [
    "<rootDir>/tests/jestSetup.ts",
    "@testing-library/jest-native/extend-expect",
  ],

  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
};
