import { render, screen } from "@testing-library/react";
import FilePreviewList from "../components/FilePreviewList";

beforeAll(() => {
  Object.defineProperty(globalThis, "URL", {
    value: {
      createObjectURL: vi.fn(() => "blob:mock"),
      revokeObjectURL: vi.fn(),
    },
    writable: true,
  });
});

test("renders image preview for image files", () => {
  const imgFile = new File([new Uint8Array(10)], "photo.png", { type: "image/png" });
  render(<FilePreviewList files={[imgFile]} />);

  expect(screen.getByText("photo.png")).toBeInTheDocument();
  expect(screen.getByRole("img")).toBeInTheDocument();
});

test("renders pdf preview for pdf files", () => {
  const pdfFile = new File([new Uint8Array(10)], "doc.pdf", { type: "application/pdf" });
  render(<FilePreviewList files={[pdfFile]} />);

  expect(screen.getByText("doc.pdf")).toBeInTheDocument();
  expect(screen.getByTitle("doc.pdf")).toBeInTheDocument(); // iframe title = file.name
});