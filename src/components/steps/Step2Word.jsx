import { useState, useCallback } from "react";
import * as mammoth from "mammoth";
import { UploadCloud, FileText, CheckCircle2 } from "lucide-react";

export function Step2Word({ onComplete, onBack, initialText = "", initialFileName = "" }) {
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState(initialFileName);
  const [docText, setDocText] = useState(initialText);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file) => {
    if (!file || !file.name.match(/\.(docx)$/)) {
      setError("Please upload a valid Word Document (.docx).");
      return;
    }

    setError("");
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target.result;
        const result = await mammoth.extractRawText({ arrayBuffer });
        
        if (!result.value.trim()) {
          setError("The document appears to be empty or contains no readable text.");
          return;
        }

        setDocText(result.value);
        if (result.messages.length > 0) {
          console.warn("Mammoth messages:", result.messages);
        }
      } catch (err) {
        setError("Error reading the Word file. Ensure it is a valid .docx format.");
        console.error(err);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Word Template</h2>
        <p className="text-gray-500 mb-6">Upload your .docx letter template. We will extract the text for you to insert placeholders.</p>

        {/* Dropzone */}
        {!fileName ? (
          <div 
            className={`flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-xl transition-all ${
              isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50 hover:bg-gray-100 cursor-pointer"
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('word-upload').click()}
          >
            <UploadCloud size={48} className={`mb-4 ${isDragging ? "text-blue-500" : "text-gray-400"}`} />
            <p className="text-gray-700 font-medium text-lg">Click or drag Word file here</p>
            <p className="text-sm text-gray-400 mt-2">Supports .docx</p>
            <input 
              id="word-upload" 
              type="file" 
              accept=".docx" 
              className="hidden" 
              onChange={(e) => processFile(e.target.files[0])}
            />
          </div>
        ) : (
          <div className="p-6 bg-blue-50 rounded-xl border border-blue-200 flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg text-blue-700">
                <FileText size={28} />
              </div>
              <div>
                <p className="font-semibold text-blue-800">{fileName}</p>
                <p className="text-sm text-blue-600">Successfully extracted document text</p>
              </div>
            </div>
            <div className="text-blue-600">
              <CheckCircle2 size={32} />
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 border border-red-200 rounded-lg font-medium">
            {error}
          </div>
        )}

        {docText && (
          <div className="mt-8">
             <h3 className="text-lg font-semibold text-gray-800 mb-4">Extracted Text Preview</h3>
             <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 max-h-[300px] overflow-y-auto font-serif whitespace-pre-wrap text-gray-700 leading-relaxed shadow-inner">
               {docText.slice(0, 1000)}{docText.length > 1000 ? "\n\n... (truncated for preview)" : ""}
             </div>

             <div className="mt-8 flex justify-between">
              <button 
                onClick={onBack}
                className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold py-3 px-8 rounded-xl shadow-sm transition-all hover:scale-105 active:scale-95"
              >
                Back
              </button>
              <button 
                onClick={() => onComplete(docText)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl shadow-md transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
              >
                Proceed to Editor
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
