import { useState } from "react";
import { WizardProgress } from "./components/WizardProgress";
import { Step1Excel } from "./components/steps/Step1Excel";
import { Step2Word } from "./components/steps/Step2Word";
import { Step3Editor } from "./components/steps/Step3Editor";
import { Step4LivePreview } from "./components/steps/Step4LivePreview";
import { Step5Final } from "./components/steps/Step5Final";

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [maxStepReached, setMaxStepReached] = useState(1);
  const [excelData, setExcelData] = useState([]);
  const [excelHeaders, setExcelHeaders] = useState([]);
  const [excelFileName, setExcelFileName] = useState("");
  const [templateText, setTemplateText] = useState("");
  const [wordFileName, setWordFileName] = useState("");
  const [generatedFiles, setGeneratedFiles] = useState([]);

  const STEPS = [
    { title: "Upload Data" },
    { title: "Upload Template" },
    { title: "Edit & Map" },
    { title: "Live Preview" },
    { title: "Download ZIP" }
  ];

  const updateStep = (newStep) => {
    setCurrentStep(newStep);
    setMaxStepReached(Math.max(maxStepReached, newStep));
  };

  const handleExcelUpload = (data, headers, fileName) => {
    setExcelData(data);
    setExcelHeaders(headers);
    setExcelFileName(fileName);
    updateStep(2);
  };

  const handleWordUpload = (text, fileName) => {
    setTemplateText(text);
    setWordFileName(fileName);
    updateStep(3);
  };

  const handleEditorNext = (updatedText) => {
    setTemplateText(updatedText);
    updateStep(4);
  };

  const handleStartGenerate = () => {
    // Moves directly to Step 5, which handles the generation loader on mount
    updateStep(5);
  };

  const handleRestart = () => {
    setCurrentStep(1);
    setMaxStepReached(1);
    setExcelData([]);
    setExcelHeaders([]);
    setExcelFileName("");
    setTemplateText("");
    setWordFileName("");
    setGeneratedFiles([]);
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleStepClick = (index) => {
    const targetStep = index + 1;
    // Only allow navigating to steps they have already unlocked
    if (targetStep <= maxStepReached) {
      setCurrentStep(targetStep);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Premium Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-blue-500/30 shadow-lg ring-2 ring-blue-100">
               LM
             </div>
             <div>
               <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                 LetterMerge
               </h1>
             </div>
          </div>
          <p className="text-sm font-semibold tracking-wide text-blue-600 uppercase bg-blue-50 px-4 py-1.5 rounded-full ring-1 ring-blue-100">
             Pro Engine
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Wizard Header */}
        <WizardProgress 
          steps={STEPS} 
          currentStep={currentStep} 
          maxStepReached={maxStepReached}
          onStepClick={handleStepClick} 
        />
        
        {/* Step Rendering */}
        <div className="mt-8 transition-all">
          {currentStep === 1 && (
            <Step1Excel 
              onComplete={handleExcelUpload} 
              initialData={excelData}
              initialHeaders={excelHeaders}
              initialFileName={excelFileName}
            />
          )}
          {currentStep === 2 && (
            <Step2Word 
              onComplete={handleWordUpload} 
              onBack={handleBack} 
              initialText={templateText}
              initialFileName={wordFileName}
            />
          )}
          {currentStep === 3 && (
            <Step3Editor 
              templateText={templateText} 
              headers={excelHeaders} 
              onUpdateTemplate={setTemplateText} 
              onNext={handleEditorNext} 
              onBack={handleBack}
            />
          )}
          {currentStep === 4 && (
            <Step4LivePreview 
               templateText={templateText}
               excelData={excelData}
               headers={excelHeaders}
               onGenerate={handleStartGenerate}
               onBack={handleBack}
            />
          )}
          {currentStep === 5 && (
            <Step5Final
               excelData={excelData}
               templateText={templateText}
               headers={excelHeaders}
               generatedFiles={generatedFiles}
               setGeneratedFiles={setGeneratedFiles}
               onRestart={handleRestart}
               onBack={handleBack}
            />
          )}
        </div>
      </main>

      <footer className="mt-auto py-8 text-center text-sm font-medium text-gray-400">
        100% Client-Side. Your data never leaves your browser.
      </footer>
    </div>
  );
}

export default App;
