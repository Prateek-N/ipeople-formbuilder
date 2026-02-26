import { useEffect, useState } from "react";

type Props = {
  files: File[];
  onRemoveAtIndex?: (index: number) => void;
};

function formatKB(bytes: number) {
  return `${Math.round(bytes / 1024)} KB`;
}

export default function FilePreviewList({ files, onRemoveAtIndex }: Props) {
  const [urls, setUrls] = useState<string[]>([]);

  // Create local "blob:" URLs so the browser can preview files without uploading to a server
  useEffect(() => {
    const newUrls = files.map((file) => URL.createObjectURL(file));
    setUrls(newUrls);

    // Cleanup: prevents memory leaks when files change/remove
    return () => {
      newUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files]);

  if (files.length === 0) return null;

  return (
    <div style={{ marginTop: 16, maxWidth: 700 }}>
      <h3 style={{ marginBottom: 10 }}>File Previews</h3>

      {files.map((file, index) => {
        const url = urls[index] || "";
        const isImage = file.type.startsWith("image/");
        const isPdf = file.type === "application/pdf";

        return (
          <div
            key={`${file.name}-${index}`}
            style={{
              border: "1px solid #ddd",
              borderRadius: 10,
              padding: 12,
              marginBottom: 12,
            }}
          >
            {/* Header: file info + actions */}
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{file.name}</div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {file.type || "unknown type"} • {formatKB(file.size)}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <a href={url} download={file.name}>
                  <button type="button">Download</button>
                </a>

                {onRemoveAtIndex && (
                  <button type="button" onClick={() => onRemoveAtIndex(index)}>
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Preview area */}
            <div style={{ marginTop: 10 }}>
              {isImage && (
                <img
                  src={url}
                  alt={file.name}
                  style={{ maxWidth: "100%", borderRadius: 8, border: "1px solid #eee" }}
                />
              )}

              {isPdf && (
                <iframe
                  title={file.name}
                  src={url}
                  style={{
                    width: "100%",
                    height: 420,
                    border: "1px solid #eee",
                    borderRadius: 8,
                  }}
                />
              )}

              {!isImage && !isPdf && (
                <div style={{ fontSize: 14 }}>
                  Preview not available for this file type.
                  <div style={{ marginTop: 6, opacity: 0.85 }}>
                    You can still download/open the file using the Download button.
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}