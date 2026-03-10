import { fireEvent, render, screen } from "@testing-library/react";
import FileUploadField from "../components/FileUploadField";

function makeFile(name: string, type: string, sizeBytes = 1024) {
  return new File([new Uint8Array(sizeBytes)], name, { type });
}

function getHiddenFileInput() {
  return document.querySelector('input[type="file"]') as HTMLInputElement;
}

test("rejects file type not in acceptedTypes", () => {
  const onChange = vi.fn();

  render(
    <FileUploadField
      label="Upload Documents"
      acceptedTypes={["application/pdf"]}
      onChange={onChange}
    />
  );

  const input = getHiddenFileInput();
  const bad = makeFile("photo.png", "image/png", 1000);

  fireEvent.change(input, { target: { files: [bad] } });

  expect(screen.getByText(/type is not allowed/i)).toBeInTheDocument();
});

test("rejects file larger than maxFileSizeMB", () => {
  const onChange = vi.fn();

  render(<FileUploadField label="Upload Documents" maxFileSizeMB={1} onChange={onChange} />);

  const input = getHiddenFileInput();
  const big = makeFile("big.pdf", "application/pdf", 2 * 1024 * 1024); // 2MB > 1MB

  fireEvent.change(input, { target: { files: [big] } });

  expect(screen.getByText(/too large/i)).toBeInTheDocument();
});

test("multiple mode merges selected files across multiple selections", () => {
  const onChange = vi.fn();

  render(
    <FileUploadField
      label="Upload Documents"
      multiple={true}
      acceptedTypes={["application/pdf"]}
      onChange={onChange}
    />
  );

  const input = getHiddenFileInput();
  const f1 = makeFile("a.pdf", "application/pdf");
  const f2 = makeFile("b.pdf", "application/pdf");

  fireEvent.change(input, { target: { files: [f1] } });
  fireEvent.change(input, { target: { files: [f2] } });

  // last call should have 2 files
  const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as File[];
  expect(last.length).toBe(2);

  // UI list should show both file names
  expect(screen.getByText(/a\.pdf/i)).toBeInTheDocument();
  expect(screen.getByText(/b\.pdf/i)).toBeInTheDocument();
});

test("remove button removes a selected file", () => {
  const onChange = vi.fn();

  render(
    <FileUploadField
      label="Upload Documents"
      multiple={true}
      acceptedTypes={["application/pdf"]}
      onChange={onChange}
    />
  );

  const input = getHiddenFileInput();
  const f1 = makeFile("a.pdf", "application/pdf");

  fireEvent.change(input, { target: { files: [f1] } });

  // Remove button should exist
  fireEvent.click(screen.getByRole("button", { name: /remove/i }));

  // After removal, it should no longer be in UI list
  expect(screen.queryByText(/a\.pdf/i)).not.toBeInTheDocument();
});