import { useState } from "react";
import FileUploadField from "./components/FileUploadField";
import FilePreviewList from "./components/FilePreviewList";


function App() {
  const [files, setFiles] = useState<File[]>([]);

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