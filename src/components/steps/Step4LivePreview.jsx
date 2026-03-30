import React, { useState } from "react";
import { ChevronRight, ChevronLeft, FastForward, PlayCircle } from "lucide-react";

export function Step4LivePreview({ templateText, excelData, headers, onGenerate, onBack }) {
  const [rowIndex, setRowIndex] = useState(0);

  const currentRow = excelData[rowIndex] || {};

  // Replace placeholders with actual row data
  const renderPreview = () => {
    let replacedText = templateText.replace(/\{\{([^}]+)\}\}/g, (match, p1) => {
      const isHeaderValid = headers.includes(p1);
      if (isHeaderValid) {
        // If data is missing for this cell, show empty space
        const value = currentRow[p1] !== undefined ? currentRow[p1] : "";
        return `<span class="bg-blue-100 text-blue-900 px-1 rounded transition-colors whitespace-pre-wrap break-words">${value}</span>`;
      } else {
        // Unrecognized placeholder
        return `<span class="bg-red-100 text-red-900 border-b border-red-500 px-1 rounded opacity-75">${match}</span>`;
      }
    });
    
    // Replace newlines with <br> for HTML rendering
    replacedText = replacedText.replace(/\n/g, '<br/>');
    
    return replacedText;
  };

  const nextRow = () => setRowIndex(p => Math.min(excelData.length - 1, p + 1));
  const prevRow = () => setRowIndex(p => Math.max(0, p - 1));

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl p-4 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[70vh]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 pb-6 border-b border-gray-100 mt-2 gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <PlayCircle className="text-blue-500" size={28}/> Live Letter Preview
            </h2>
            <p className="text-gray-500 mt-2 text-sm md:text-lg">Verify the merged result before generating batches.</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={onBack}
              className="flex-1 md:flex-none justify-center bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold py-3 px-4 md:px-8 rounded-xl shadow-sm transition-all text-base md:text-lg hover:scale-105 active:scale-95 flex items-center"
            >
              Back
            </button>
            <button 
              onClick={onGenerate}
              className="flex-1 md:flex-none justify-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 md:px-8 rounded-xl shadow-md transition-all flex items-center gap-2 hover:scale-105 active:scale-95 text-base md:text-lg"
            >
              Start Generation <FastForward size={22}/>
            </button>
          </div>
        </div>

        {/* Browser Mockup Frame for Preview */}
        <div className="flex-1 bg-gray-50 rounded-xl border border-gray-200 flex flex-col overflow-hidden shadow-inner">
          
          {/* Controls Header */}
          <div className="bg-gray-100 border-b border-gray-200 p-3 md:p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wider text-center w-full sm:w-auto">
              Document View
            </span>
            
            <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
              <button 
                onClick={prevRow} 
                disabled={rowIndex === 0}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-600"
              >
                <ChevronLeft size={20} />
              </button>
              
              <span className="text-sm font-bold text-gray-700 min-w-[120px] text-center">
                Row {rowIndex + 1} <span className="text-gray-400 font-normal">of {excelData.length}</span>
              </span>
              
              <button 
                onClick={nextRow} 
                disabled={rowIndex === excelData.length - 1}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-600"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Actual Rendered Content */}
          <div className="p-4 md:p-8 lg:p-12 overflow-y-auto flex-1 bg-white mx-auto w-full max-w-4xl shadow-sm border-x border-gray-50 my-2 md:my-4">
            <div 
              className="font-serif text-base md:text-lg text-gray-800 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderPreview() }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
