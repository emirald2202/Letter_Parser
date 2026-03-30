import { useState, useEffect, useRef } from "react";
import { Settings, Loader2 } from "lucide-react";

export function Step5Generate({ excelData, templateText, headers, onGenerationComplete }) {
  const [progress, setProgress] = useState(0);
  const workerRef = useRef(false);

  useEffect(() => {
    // Prevent double execution on mount in strict mode
    if (workerRef.current) return;
    workerRef.current = true;

    const startProcessing = async () => {
      try {
        const { generateLetters } = await import("../../utils/fileWorkers");
        
        // This is artificially slowed slightly for user UX so they see processing
        // But for massive datasets, we batch it.
        const results = await generateLetters(excelData, templateText, headers, (pct) => {
           setProgress(Math.round(pct));
        });

        // Delay slight to ensure progress stays at 100 before transition
        setTimeout(() => {
          onGenerationComplete(results);
        }, 800);

      } catch (err) {
        console.error("Generation error:", err);
      }
    };

    startProcessing();
  }, [excelData, templateText, headers, onGenerationComplete]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-[50vh] flex items-center justify-center">
      <div className="bg-white rounded-2xl p-10 shadow-lg border border-gray-100 max-w-lg w-full text-center">
        
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
          <div className="relative bg-blue-600 w-full h-full rounded-full flex items-center justify-center text-white shadow-xl">
            <Settings size={40} className="animate-spin-slow" />
          </div>
        </div>

        <h2 className="text-3xl font-extrabold text-gray-800 mb-3">Compiling Letters</h2>
        <p className="text-gray-500 mb-8 font-medium">Generating {excelData.length} personalized documents...</p>

        {/* Progress Bar Container */}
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
