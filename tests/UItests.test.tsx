import { fireEvent, render } from "@testing-library/react-native";
import React from "react";
import DashboardScreen from "../app/dashboard";
import LandingEditor from "../app/editor/LandingEditor";

/**
 * Mocking expo-router to avoid actual navigation during tests.
 * useRouter: prevents real navigation actions.
 * useLocalSearchParams: BaseEditor depends on it for preview mode.
 */
jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
}));

/**
 * Mocking Firebase auth so onFinish won't fail.
 */
jest.mock("../services/firebase", () => ({
  auth: { currentUser: { uid: "123" } },
}));

describe("UI Test,Add Block", () => {
  test("user can add a title block and menu closes", () => {
    /** Render the editor component */
    const screen = render(
      <LandingEditor templateId="basic" startPreview={false} />
    );

    /** Verify that the 'Add block' button is displayed */
    const addButton = screen.getByText("+ Add block");
    expect(addButton).toBeTruthy();

    /** Open the block selection menu */
    fireEvent.press(addButton);

    /** Verify that the menu shows the available block types */
    const titleBtn = screen.getByText("Title");
    expect(titleBtn).toBeTruthy();

    /** Add a title block */
    fireEvent.press(titleBtn);

    /** Verify that a new title block input appears */
    const titleInput = screen.getByPlaceholderText("Click to edit title");
    expect(titleInput).toBeTruthy();

    /** Verify that the block selection menu is closed */
    expect(() => screen.getByText("Title")).toThrow();
  });
});

// Mock expo-router
jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
  }),
}));

// Mock ViewModel so the UI can render freely
jest.mock("../viewModels/dashboardViewModel", () => ({
  useDashboardViewModel: jest.fn(() => ({
    loading: false,
    role: "creator",
    pages: [],
    safeDrafts: [],
    safePublished: [],
    inviteCode: "ABC123",
    teamOpen: false,
    toggleTeam: jest.fn(),
    goCreateNew: jest.fn(),
    goDrafts: jest.fn(),
    goPublished: jest.fn(),
    copyInvite: jest.fn(),
    logout: jest.fn(),
  })),
}));


 /**
   * Ensures that:
   * Team section is collapsed by default
   * Pressing the toggle opens the team box
   * Pressing again closes it
   */
describe("Dashboard UI Test,Team Access toggle", () => {
  test("user can expand and collapse the Team Access section", () => {
    const screen = render(<DashboardScreen />);

    // Button exists
    const toggle = screen.getByText("Team Access ▸");
    expect(toggle).toBeTruthy();

    // Press to open
    fireEvent.press(toggle);

    // After press, invite code box should appear
    expect(screen.getByText("ABC123")).toBeTruthy();

    // Press again to close
    fireEvent.press(toggle);

    // After closing, invite code should not exist
    expect(() => screen.getByText("ABC123")).toThrow();
  });
});
