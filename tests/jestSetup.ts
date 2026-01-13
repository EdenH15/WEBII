// Silence Expo OS warnings
process.env.EXPO_OS = "android";

// --- expo-router mock (clean & minimal) ---
jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
  }),
  useLocalSearchParams: () => ({ preview: "0" }),
  Link: ({ children }: any) => children,
  Stack: ({ children }: any) => children,
  Slot: ({ children }: any) => children,
}));

// --- expo-clipboard mock ---
jest.mock("expo-clipboard", () => ({
  setStringAsync: jest.fn(),
}));

// --- react-native Share mock ---
jest.mock("react-native/Libraries/Share/Share", () => ({
  share: jest.fn(),
}));

// --- expo-av mock ---
jest.mock("expo-av", () => ({
  Video: () => null,
  ResizeMode: { CONTAIN: "contain" },
}));

// --- pagesService mock (no firebase loading) ---
jest.mock("../services/pagesService", () => ({
  savePage: jest.fn(),
}));

console.log("✓ jestSetup loaded");
