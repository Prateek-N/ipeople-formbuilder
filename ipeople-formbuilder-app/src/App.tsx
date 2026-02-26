import { useState } from "react";
import FileUploadField from "./components/FileUploadField";
import FilePreviewList from "./components/FilePreviewList";
import SignatureField from "./components/SignatureField";

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [signature, setSignature] = useState<string | null>(null);

  return (
    <div style={{ padding: 20 }}>
      <h1>Form Builder</h1>
      <p>Week 1 — Form Architecture Setup</p>

      <hr style={{ margin: "20px 0" }} />

      <h2>Feature #32: File Upload Field</h2>

      <FileUploadField
        label="Upload Documents"
        multiple={true}
        maxFileSizeMB={5}
        acceptedTypes={["application/pdf", "image/png", "image/jpeg"]}
        onChange={(f) => setFiles(f)}
      />
      <hr style={{ margin: "20px 0" }} />

<h2>Feature #33: Signature Field</h2>

<SignatureField
  label="Sign Here"
  value={signature}
  onChange={(dataUrl) => setSignature(dataUrl)}
/>

{signature && (
  <div style={{ marginTop: 12 }}>
    <div style={{ fontWeight: 600, marginBottom: 6 }}>Saved Signature Preview:</div>
    <img
      src={signature}
      alt="signature preview"
      style={{ border: "1px solid #ddd", borderRadius: 8, maxWidth: "100%" }}
    />
  </div>
)}
      <FilePreviewList
  files={files}
  onRemoveAtIndex={(index) =>
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }
/>

      <div style={{ marginTop: 16 }}>
        <strong>Files selected:</strong> {files.length}
      </div>
    </div>
  );
}

export default App;