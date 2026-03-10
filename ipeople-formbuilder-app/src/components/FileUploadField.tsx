import { useRef, useState } from "react";

type Props = {
  label: string;
  multiple?: boolean;
  maxFileSizeMB?: number; // per-file size limit
  acceptedTypes?: string[]; // MIME types like ["application/pdf", "image/png"]
  required?: boolean;
  onChange: (files: File[]) => void;
};

export default function FileUploadField({
  label,
  multiple = false,
  maxFileSizeMB = 5,
  acceptedTypes,
  required = false,
  onChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [requiredError, setRequiredError] = useState<string | null>(null);

  const [selected, setSelected] = useState<File[]>([]);
  const maxBytes = maxFileSizeMB * 1024 * 1024;

  function validateFiles(files: File[]): File[] {
    setError(null);

    const valid: File[] = [];

    for (const f of files) {
      if (f.size > maxBytes) {
        setError(`"${f.name}" is too large. Max allowed is ${maxFileSizeMB} MB per file.`);
        continue;
      }

      if (acceptedTypes && acceptedTypes.length > 0 && !acceptedTypes.includes(f.type)) {
        setError(`"${f.name}" type is not allowed.`);
        continue;
      }

      valid.push(f);
    }

    return valid;
  }

  function applyRequiredError(files: File[]) {
    if (required && files.length === 0) {
      setRequiredError("This field is required.");
    } else {
      setRequiredError(null);
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;

    const incoming = Array.from(files);
    const valid = validateFiles(incoming);

    // Merge for multiple; replace for single
    const merged = multiple ? [...selected, ...valid] : valid.slice(0, 1);

    // Deduplicate by name + size (simple approach)
    const finalFiles = merged.filter(
      (file, index, self) =>
        index === self.findIndex((f) => f.name === file.name && f.size === file.size)
    );

    setSelected(finalFiles);
    onChange(finalFiles);
    applyRequiredError(finalFiles);
  }

  function onBrowseClick() {
    inputRef.current?.click();
  }

  function removeFile(index: number) {
    const next = selected.filter((_, i) => i !== index);
    setSelected(next);
    onChange(next);
    applyRequiredError(next);
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
        {label} {required ? <span style={{ color: "crimson" }}>*</span> : null}
      </label>

      <div
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={onBrowseClick}
        style={{
          border: "2px dashed #999",
          padding: 18,
          borderRadius: 10,
          background: isDragging ? "#f2f2f2" : "transparent",
          cursor: "pointer",
        }}
      >
        <div style={{ marginBottom: 8 }}>
          Drag & drop {multiple ? "files" : "a file"} here, or click to browse
        </div>

        <div style={{ fontSize: 12, opacity: 0.8 }}>
          Max size: {maxFileSizeMB}MB {multiple ? "each" : ""}
          {acceptedTypes?.length ? ` • Allowed: ${acceptedTypes.join(", ")}` : ""}
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes?.join(",")}
          style={{ display: "none" }}
          onChange={(e) => {
            handleFiles(e.target.files);
            // important: allow selecting same file again
            e.currentTarget.value = "";
          }}
        />
      </div>

      {error && <div style={{ color: "crimson", marginTop: 8 }}>{error}</div>}
      {requiredError && <div style={{ color: "crimson", marginTop: 8 }}>{requiredError}</div>}

      {selected.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Selected files:</div>
          <ul style={{ paddingLeft: 18 }}>
            {selected.map((f, i) => (
              <li key={`${f.name}-${i}`} style={{ marginBottom: 6 }}>
                {f.name} ({Math.round(f.size / 1024)} KB)
                <button
                  type="button"
                  style={{ marginLeft: 10 }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFile(i);
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}