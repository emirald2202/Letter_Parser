import { useState } from "react";
import { DownloadCloud, CheckCircle, FileCheck, RefreshCw } from "lucide-react";

export function Step6Download({ generatedFiles, onRestart }) {
  const [downloading, setDownloading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Take the first generated file as a preview
  const previewDoc = generatedFiles[0]?.content || "No preview available.";

  const handleDownloadZip = async () => {
    setDownloading(true);
    
    try {
      const { downloadZip } = await import("../../utils/fileWorkers");
      await downloadZip(generatedFiles);
      setSuccess(true);
    } catch (err) {
      console.error("ZIP Error", err);
      alert("Failed to create ZIP archive.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 min-h-[70vh] flex flex-col items-center justify-center p-4">
       
       <div className="text-center mb-10">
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

         <button
           onClick={handleDownloadZip}
           disabled={downloading}
           className={`w-full py-4 px-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
             success 
               ? "bg-green-600 hover:bg-green-700 shadow-green-500/25" 
               : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/25"
           } text-white shadow-lg active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed mb-4`}
         >
           {downloading ? (
             <span className="animate-pulse">Packaging ZIP...</span>
           ) : success ? (
             <>Downloaded successfully <CheckCircle size={24} /></>
           ) : (
             <>Download All as ZIP <DownloadCloud size={24} /></>
           )}
         </button>

         <button
           onClick={onRestart}
           className="w-full py-3 px-6 rounded-2xl font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors flex items-center justify-center gap-2"
         >
           <RefreshCw size={18} /> Process Another Batch
         </button>

       </div>

       {/* Mini sneak peek snippet */}
       <div className="text-center text-gray-400 text-sm max-w-sm">
         Sneak peek of Letter #1 (Internal text):<br/>
         <span className="italic mt-1 inline-block bg-gray-50 p-2 rounded truncate max-w-[300px] border border-gray-100 shadow-inner">
           "{previewDoc}"
         </span>
       </div>

    </div>
  );
}
