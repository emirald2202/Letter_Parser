import React, { useState, useRef, useEffect } from "react";
import { ChevronRight, MousePointerClick } from "lucide-react";

export function Step3Editor({ templateText, headers, onUpdateTemplate, onNext, onBack }) {
  const [content, setContent] = useState(templateText || "");
  const textareaRef = useRef(null);
  const backdropRef = useRef(null);

  // Sync scroll between textarea and backdrop
  const handleScroll = () => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleTextChange = (e) => {
    setContent(e.target.value);
    onUpdateTemplate(e.target.value);
  };

  const insertPlaceholder = (header) => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const placeholder = `{{${header}}}`;

    const newContent = content.substring(0, start) + placeholder + content.substring(end);
    setContent(newContent);
    onUpdateTemplate(newContent);

    // Reset cursor position to after the placeholder
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + placeholder.length, start + placeholder.length);
    }, 0);
  };

  // Function to wrap matches in HTML spans
  // Match {{anything}} and check if it's in headers
  const getHighlightedText = (text) => {
    // Escape HTML tags to prevent XSS and rendering issues
    let escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Replace placeholders with spans
    return escaped.replace(/\{\{([^}]+)\}\}/g, (match, p1) => {
      const isValid = headers.includes(p1);
      if (isValid) {
        return `<span class="font-bold text-blue-600 bg-blue-100 rounded px-1">${match}</span>`;
      } else {
        return `<span class="font-bold text-red-600 bg-red-100 rounded px-1">${match}</span>`;
      }
    }) + "\n"; // Adding newline helps with trailing empty lines syncing correctly
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-[80vh] md:h-[70vh] flex flex-col">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-1 flex flex-col overflow-hidden">
        
        <div className="p-4 md:p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center bg-gray-50/50 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Edit Template & Insert Variables</h2>
            <p className="text-sm text-gray-500 mt-1">Click or drag the column headers to insert them at your desired position.</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={onBack}
              className="flex-1 md:flex-none justify-center bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium py-2.5 px-6 rounded-xl shadow-sm transition-all hover:scale-105 active:scale-95 text-center flex items-center"
            >
              Back
            </button>
            <button 
              onClick={() => onNext(content)}
              className="flex-1 md:flex-none justify-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-xl shadow-sm transition-all flex items-center gap-2 hover:scale-105 active:scale-95 text-center"
            >
              Preview <ChevronRight size={18}/>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-[400px]">
          
          {/* Main Editor Section */}
          <div className="flex-1 relative border-r border-gray-100 bg-gray-50 min-h-[300px]">
            {/* Backdrop: Displays the colored HTML */}
            <div 
              ref={backdropRef}
              className="absolute inset-0 p-6 font-serif text-lg leading-relaxed text-gray-800 pointer-events-none whitespace-pre-wrap overflow-auto"
              dangerouslySetInnerHTML={{ __html: getHighlightedText(content) }}
            />
            {/* Textarea: Captures input, text is invisible (transparent) but caret is visible */}
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleTextChange}
              onScroll={handleScroll}
              className="absolute inset-0 w-full h-full p-6 font-serif text-lg leading-relaxed bg-transparent text-gray-800 caret-black resize-none focus:outline-none focus:ring-0 whitespace-pre-wrap selection:bg-blue-200"
              spellCheck="false"
              style={{ color: "transparent" }}
            />
          </div>

          {/* Sidebar: Headers Library */}
          <div className="w-full md:w-80 bg-white p-6 flex flex-col overflow-y-auto border-t md:border-t-0 border-gray-100 max-h-[300px] md:max-h-none">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <MousePointerClick size={16} /> Data Columns
            </h3>
            
            <div className="flex flex-col gap-2">
              {headers.map(header => (
                <button
                  key={header}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", `{{${header}}}`);
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => insertPlaceholder(header)}
                  className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg text-gray-700 hover:text-blue-700 font-medium transition-colors flex justify-between items-center group cursor-grab active:cursor-grabbing"
                >
                  <span className="truncate">{header}</span>
                  <span className="text-xs text-gray-400 group-hover:text-blue-500 transition-colors bg-white px-2 py-1 rounded shadow-sm border border-gray-100 opacity-0 group-hover:opacity-100">
                    Insert
                  </span>
                </button>
              ))}
            </div>
            
            <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="text-sm font-semibold text-yellow-800 mb-1">Editor Validation</h4>
              <p className="text-xs text-yellow-700 leading-tight">
                Valid placeholders turn <b className="text-blue-600">Blue</b>. 
                Invalid typos or unrecognized blocks turn <b className="text-red-600">Red</b>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
