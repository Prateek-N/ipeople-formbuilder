import { fireEvent, render, screen } from "@testing-library/react";
import SignatureField from "../components/SignatureField";

beforeAll(() => {
  // mock canvas context
  HTMLCanvasElement.prototype.getContext = vi.fn(() => {
    return {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      drawImage: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
    } as any;
  });

  // mock export canvas toDataURL
  HTMLCanvasElement.prototype.toDataURL = vi.fn(() => "data:image/png;base64,MOCK");
});

test("shows required error when required=true and showError=true and no signature", () => {
  render(
    <SignatureField
      label="Sign Here"
      required={true}
      showError={true}
      value={null}
      onChange={vi.fn()}
    />
  );

  expect(screen.getByText(/signature is required/i)).toBeInTheDocument();
});

test("clear triggers onChange(null) and shows required error", () => {
  const onChange = vi.fn();

  render(
    <SignatureField
      label="Sign Here"
      required={true}
      showError={false}
      value={"data:image/png;base64,PRESET"} // makes hasInk true
      onChange={onChange}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: /clear/i }));

  expect(onChange).toHaveBeenCalledWith(null);
  expect(screen.getByText(/signature is required/i)).toBeInTheDocument();
});