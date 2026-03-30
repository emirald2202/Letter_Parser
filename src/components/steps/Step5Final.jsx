import { useState, useEffect, useRef } from "react";
import { Settings, DownloadCloud, CheckCircle, FileCheck, RefreshCw, ChevronLeft } from "lucide-react";

export function Step5Final({ excelData, templateText, headers, generatedFiles, setGeneratedFiles, onRestart, onBack }) {
  const [progress, setProgress] = useState(0);
  const [isSynthesizing, setIsSynthesizing] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const workerRef = useRef(false);

  // Compile docs on mount
  useEffect(() => {
    // Prevent double execution in strict mode
    if (workerRef.current) return;
    workerRef.current = true;

    // Reset states when remounting with new data
    setIsSynthesizing(true);
    setProgress(0);
    setSuccess(false);
    setGlobalError("");

    const startProcessing = async () => {
      try {
        const { generateLetters } = await import("../../utils/fileWorkers");
        const results = await generateLetters(excelData, templateText, headers, (pct) => {
           setProgress(Math.round(pct));
        });

        // Delay slight to ensure progress bar naturally hits 100 before transition pop
        setTimeout(() => {
          setGeneratedFiles(results);
          setIsSynthesizing(false);
        }, 800);

      } catch (err) {
        console.error("Generation error:", err);
        setGlobalError("Failed to generate letters: " + err.message);
        setIsSynthesizing(false);
      }
    };

    startProcessing();
  }, [excelData, templateText, headers, setGeneratedFiles]);

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      const { downloadZip } = await import("../../utils/fileWorkers");
      await downloadZip(generatedFiles);
      setSuccess(true);
    } catch (err) {
      console.error("ZIP Error", err);
      if (err.message !== "User cancelled download") {
        setGlobalError("Failed to create ZIP archive: " + err.message);
      }
    } finally {
      setDownloading(false);
    }
  };

  if (isSynthesizing) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-[50vh] flex items-center justify-center">
        <div className="bg-white rounded-2xl p-10 shadow-lg border border-gray-100 max-w-lg w-full text-center relative">
          
          <button 
            onClick={onBack}
            className="absolute top-4 left-4 p-2 text-gray-400 hover:text-gray-700 bg-gray-50 rounded-lg transition-colors border border-gray-100 shadow-sm"
            title="Go Back"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="relative w-24 h-24 mx-auto mb-8 mt-4">
            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative bg-blue-600 w-full h-full rounded-full flex items-center justify-center text-white shadow-xl">
              <Settings size={40} className="animate-spin-slow" />
            </div>
          </div>

          <h2 className="text-3xl font-extrabold text-gray-800 mb-3">Compiling Letters</h2>
          <p className="text-gray-500 mb-8 font-medium">Generating {excelData.length} personalized documents...</p>

          <div className="w-full bg-gray-100 rounded-full h-4 mb-4 relative overflow-hidden">
             <div 
               className="bg-green-500 h-4 rounded-full transition-all duration-300 ease-out flex items-center justify-end pr-2 overflow-hidden shadow-inner"
               style={{ width: `${progress}%` }}
             >
               <div className="w-full h-full relative">
                  <div className="absolute inset-0 bg-white/20 transform skew-x-12 translate-x-full animate-[shimmer_2s_infinite]"></div>
               </div>
             </div>
          </div>
          
          <div className="flex justify-between items-center text-sm font-bold">
             <span className="text-gray-400">Status: {progress < 100 ? "Processing" : "Complete"}</span>
             <span className="text-green-600">{progress}%</span>
          </div>

        </div>
      </div>
    );
  }

  if (globalError) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-500 min-h-[50vh] flex flex-col items-center justify-center p-4">
         <div className="bg-red-50 p-8 rounded-3xl shadow-lg border border-red-200 max-w-lg w-full text-center">
           <div className="text-red-500 mb-4">
             <Settings size={48} className="mx-auto" />
           </div>
           <h2 className="text-2xl font-bold text-red-800 mb-2">Generation Failed</h2>
           <p className="text-red-600 mb-8">{globalError}</p>
           
           <button
             onClick={onBack}
             className="px-6 py-3 bg-white border border-red-200 text-red-700 font-bold rounded-xl shadow-sm hover:bg-red-50 transition-colors inline-flex items-center gap-2"
           >
             <ChevronLeft size={20} /> Go Back to Settings
           </button>
         </div>
      </div>
    );
  }

  // Generation Complete View
  const previewDoc = generatedFiles[0]?.content || "No preview available.";

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 min-h-[70vh] flex flex-col items-center justify-center p-4">
       
       <div className="text-center mb-10 relative w-full">
         <div className="mx-auto w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm border border-green-200">
           <CheckCircle className="text-green-600 w-12 h-12" />
         </div>
         <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">
           Generation Complete
         </h1>
         <p className="text-xl text-gray-600 font-medium">
           Successfully created <span className="font-bold text-gray-900">{generatedFiles.length}</span> personalized letters.
         </p>
       </div>

       {/* Action Card */}
       <div className="bg-white p-8 rounded-3xl shadow-xl shadow-blue-900/5 max-w-lg w-full border border-gray-100 mb-8 transform transition-all hover:scale-[1.01]">
         
         <div className="flex items-center gap-4 bg-blue-50/50 p-4 rounded-2xl mb-8 border border-blue-100">
           <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 text-blue-600">
             <FileCheck size={28} />
           </div>
           <div>
             <h3 className="font-bold text-gray-800">Your archive is ready</h3>
             <p className="text-sm text-gray-500">{generatedFiles.length} standard .docx files inside</p>
           </div>
         </div>

         <div className="flex gap-4 mb-4">
           <button
             onClick={onBack}
             className="py-4 px-6 rounded-2xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all text-lg shadow-sm active:scale-95"
           >
             <ChevronLeft size={24} />
           </button>

           <button
             onClick={handleDownloadZip}
             disabled={downloading}
             className={`flex-1 py-4 px-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
               success 
                 ? "bg-green-600 hover:bg-green-700 shadow-green-500/25" 
                 : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/25"
             } text-white shadow-lg active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed`}
           >
             {downloading ? (
               <span className="animate-pulse">Packaging ZIP...</span>
             ) : success ? (
               <>Downloaded <CheckCircle size={24} /></>
             ) : (
               <>Download All as ZIP <DownloadCloud size={24} /></>
             )}
           </button>
         </div>

         <button
           onClick={onRestart}
           className="w-full py-3 px-6 rounded-2xl font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors flex items-center justify-center gap-2"
         >
           <RefreshCw size={18} /> Process Another Batch
         </button>

       </div>

       {/* Mini sneak peek snippet */}
       <div className="text-center text-gray-400 text-sm max-w-md">
         Sneak peek of Letter #1:<br/>
         <span className="italic mt-1 inline-block bg-gray-50 p-3 rounded-lg truncate w-full border border-gray-100 shadow-inner">
           "{previewDoc}"
         </span>
       </div>

    </div>
  );
}
