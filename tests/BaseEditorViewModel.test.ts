import { act, renderHook } from "@testing-library/react-native";
import { useBaseEditorViewModel } from "../viewModels/BaseEditorViewModel";

test("togglePreview should switch preview mode on and off", () => {
  const mockSetBlocks = jest.fn();

  const { result } = renderHook(() =>
    useBaseEditorViewModel({
      setBlocks: mockSetBlocks,
    })
  );

  expect(result.current.isPreview).toBe(false);

  act(() => {
    result.current.togglePreview();
  });
  expect(result.current.isPreview).toBe(true);

  act(() => {
    result.current.togglePreview();
  });
  expect(result.current.isPreview).toBe(false);
});

test("reorderBlocks should save the blocks in the new order", () => {
  const mockSetBlocks = jest.fn();

  const { result } = renderHook(() =>
    useBaseEditorViewModel({
      setBlocks: mockSetBlocks,
    })
  );

  const newBlocks = [
    { id: "2", type: "content", text: "Second", style: {} },
    { id: "1", type: "title", text: "First", style: {} },
  ];

  act(() => {
    result.current.reorderBlocks(newBlocks);
  });

 
  expect(mockSetBlocks).toHaveBeenCalledTimes(1);

  expect(mockSetBlocks).toHaveBeenCalledWith(newBlocks);

  expect(mockSetBlocks.mock.calls[0][0]).toEqual(newBlocks);
});

test("publishViaLink should generate a link and open share modal", () => {
  const mockSetBlocks = jest.fn();

  jest.spyOn(Date, "now").mockReturnValue(123456789);

  const { result } = renderHook(() =>
    useBaseEditorViewModel({
      setBlocks: mockSetBlocks,
      onFinish: jest.fn(),
    })
  );

  expect(result.current.shareValue).toBe(null);
  expect(result.current.shareOpen).toBe(false);

  act(() => {
    result.current.publishViaLink();
  });

  
  expect(result.current.shareValue).toBe(
    "https://webii.app/demo/123456789"
  );

  expect(result.current.shareOpen).toBe(true);

  expect(result.current.publishOpen).toBe(false);
});

