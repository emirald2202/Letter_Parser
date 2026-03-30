import { useState, useCallback } from "react";
import * as XLSX from "xlsx";
import { UploadCloud, FileSpreadsheet, CheckCircle2 } from "lucide-react";

export function Step1Excel({ onComplete, initialData = [], initialHeaders = [], initialFileName = "" }) {
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState(initialFileName);
  const [headers, setHeaders] = useState(initialHeaders);
  const [previewData, setPreviewData] = useState(initialData);
  const [isDragging, setIsDragging] = useState(false);
  const [workbookSheet, setWorkbookSheet] = useState(null); // store worksheet for re-parsing
  
  // Advanced Settings
  const [headerRow, setHeaderRow] = useState(1); // 1-indexed
  const [rowFilterType, setRowFilterType] = useState("all");
  const [customRange, setCustomRange] = useState("");
  const [totalParsedRows, setTotalParsedRows] = useState(initialData.length);

  // Re-parse sheet based on current settings
  const applySettings = useCallback((sheet = workbookSheet, hRow = headerRow, fType = rowFilterType, cRange = customRange) => {
    if (!sheet) return;
    
    try {
      // range in sheet_to_json is 0-indexed for the header row
      const json = XLSX.utils.sheet_to_json(sheet, { defval: "", range: Math.max(0, hRow - 1) });
      
      if (json.length === 0) {
        setError("No valid rows found after the selected header row.");
        setHeaders([]);
        setPreviewData([]);
        setTotalParsedRows(0);
        return;
      }

      const cols = Object.keys(json[0]);
      let finalData = json;

      // Filter rows if custom
      if (fType === "custom" && cRange.trim()) {
        const allowedIndices = new Set();
        const parts = cRange.split(",");
        parts.forEach(part => {
          const rangeMatch = part.match(/^\s*(\d+)\s*-\s*(\d+)\s*$/);
          if (rangeMatch) {
            let start = parseInt(rangeMatch[1], 10);
            let end = parseInt(rangeMatch[2], 10);
            for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
              allowedIndices.add(i - 1); // 1-indexed from user perspective (Row 1 = first data row)
            }
          } else {
            const num = parseInt(part, 10);
            if (!isNaN(num)) allowedIndices.add(num - 1);
          }
        });

        if (allowedIndices.size > 0) {
          finalData = json.filter((_, idx) => allowedIndices.has(idx));
        }
      }

      setError("");
      setHeaders(cols);
      setTotalParsedRows(finalData.length);
      setPreviewData(finalData); // show all rows in scrollable view
      
      window.tempExcelData = { data: finalData, headers: cols };
    } catch {
      setError("Error parsing the file or invalid Header/Range parameters.");
    }
  }, [workbookSheet, headerRow, rowFilterType, customRange]);

  const processFile = (file) => {
    if (!file || !file.name.match(/\.(xlsx|xls|csv)$/)) {
      setError("Please upload a valid Excel or CSV file.");
      return;
    }

    setError("");
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        setWorkbookSheet(sheet);
        
        // Let's do a fast initial check to auto-detect header row
        // If we see it's mostly empty initially we could guess, but user can change it.
        // We'll default to 1 for simplicity and immediately apply.
        applySettings(sheet, headerRow, rowFilterType, customRange);
      } catch {
        setError("Error parsing the Excel file. Please ensure it's a valid XLSX/CSV format.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleNext = () => {
    // If we have re-parsed or newly parsed data via window.tempExcelData, use it.
    // Otherwise, we must be looking at hydrated state so we just proceed with what we have.
    if (window.tempExcelData) {
      onComplete(window.tempExcelData.data, window.tempExcelData.headers, fileName);
    } else if (previewData.length > 0) {
      onComplete(previewData, headers, fileName);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Data Source</h2>
        <p className="text-gray-500 mb-6">Upload your Excel (.xlsx) containing the data for your customized letters.</p>

        {/* Dropzone */}
        {!fileName ? (
          <div 
            className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-all ${
              isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50 hover:bg-gray-100 cursor-pointer"
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('excel-upload').click()}
          >
            <UploadCloud size={48} className={`mb-4 ${isDragging ? "text-blue-500" : "text-gray-400"}`} />
            <p className="text-gray-700 font-medium text-lg">Click or drag Excel file here</p>
            <p className="text-sm text-gray-400 mt-2">Supports .xlsx, .xls, .csv</p>
            <input 
              id="excel-upload" 
              type="file" 
              accept=".xlsx, .xls, .csv" 
              className="hidden" 
              onChange={(e) => processFile(e.target.files[0])}
            />
          </div>
        ) : (
          <div className="p-6 bg-green-50 rounded-xl border border-green-200 flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg text-green-700">
                <FileSpreadsheet size={28} />
              </div>
              <div>
                <p className="font-semibold text-green-800">{fileName}</p>
                <p className="text-sm text-green-600">Successfully loaded {headers.length} columns</p>
              </div>
            </div>
            <div className="text-green-600">
              <CheckCircle2 size={32} />
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 border border-red-200 rounded-lg font-medium">
            {error}
          </div>
        )}

        {workbookSheet && (
          <div className="mt-8 bg-gray-50 p-6 rounded-xl border border-gray-200 mb-8 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"> Data Import Settings </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Header Configuration */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Header Row Number (Excel Row)
                </label>
                <p className="text-xs text-gray-500 mb-2">Which row contains your column names?</p>
                <input 
                  type="number" 
                  min="1" 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={headerRow}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 1;
                    setHeaderRow(val);
                    applySettings(workbookSheet, val, rowFilterType, customRange);
                  }}
                />
              </div>

              {/* Data Rows Configuration */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Data Rows to Process
                </label>
                <p className="text-xs text-gray-500 mb-2">Select which records to generate letters for.</p>
                
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="filter" 
                      checked={rowFilterType === "all"} 
                      onChange={() => {
                        setRowFilterType("all");
                        applySettings(workbookSheet, headerRow, "all", customRange);
                      }}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium">All valid rows</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      name="filter" 
                      checked={rowFilterType === "custom"} 
                      onChange={() => {
                        setRowFilterType("custom");
                        applySettings(workbookSheet, headerRow, "custom", customRange);
                      }}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium">Custom range</span>
                  </label>
                </div>
                
                {rowFilterType === "custom" && (
                  <input 
                    type="text" 
                    placeholder="e.g. 1-5, 8, 11-15" 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={customRange}
                    onChange={(e) => {
                      setCustomRange(e.target.value);
                      applySettings(workbookSheet, headerRow, "custom", e.target.value);
                    }}
                  />
                )}
              </div>

            </div>
          </div>
        )}

        {headers.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Detected Columns</h3>
            <div className="flex flex-wrap gap-2 mb-8">
              {headers.map((h, i) => (
                <span key={i} className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-lg text-sm font-medium border border-blue-200">
                  {h}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Data Preview <span className="text-sm font-normal text-gray-500 ml-2">(Showing all {totalParsedRows} selected rows)</span>
              </h3>
            </div>
            
            <div className="mb-4 p-3 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg text-sm font-medium flex items-center justify-between">
              <span>All <b>{totalParsedRows}</b> valid rows have been parsed and are stored in memory for generation.</span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm max-h-[400px]">
              <table className="w-full text-left text-sm whitespace-nowrap relative">
                <thead className="bg-gray-100 text-gray-700 uppercase font-semibold sticky top-0 z-10 shadow-sm">
                  <tr>
                    {headers.map(h => <th key={h} className="px-5 py-3 border-b">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {previewData.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      {headers.map(h => (
                        <td key={h} className="px-5 py-3 text-gray-600">{row[h]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 flex justify-end">
              <button 
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl shadow-md transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
              >
                Continue to Step 2
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
