import { Document, Packer, Paragraph, TextRun } from "docx";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// Generate a DOCX blob from raw text
export const createDocxBlob = async (text = "") => {
  // Split paragraph by newlines
  const paragraphs = text.split("\n").map(pText => {
    if (!pText || pText.length === 0) {
       return new Paragraph({});
    }
    return new Paragraph({
      children: [
        new TextRun({
          text: pText,
          font: "Times New Roman",
          size: 24, // 12pt (docx uses half-points)
        })
      ]
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs,
      },
    ],
  });

  return await Packer.toBlob(doc);
};

// Main processing loop
export const generateLetters = async (excelData = [], templateText = "", headers = [], progressCallback) => {
  const generatedFiles = [];
  const total = excelData.length;

  for (let i = 0; i < total; i++) {
    const row = excelData[i];
    
    // Replace text
    let letterText = templateText.replace(/\{\{([^}]+)\}\}/g, (match, p1) => {
      if (headers.includes(p1)) {
        return row[p1] !== undefined ? String(row[p1]) : "";
      }
      return match; // Leave unmatched as is
    });

    const blob = await createDocxBlob(letterText);
    
    // Try to find a meaningful filename from the row (like Name, Company, Email)
    const possibleNameKeys = ["Name", "First Name", "Company", "ID"];
    let baseName = `Document`;
    
    for (const key of possibleNameKeys) {
      const matchKey = headers.find(h => h.toLowerCase().includes(key.toLowerCase()));
      if (matchKey && row[matchKey]) {
        baseName = String(row[matchKey]).replace(/[^a-zA-Z0-9_\-]/g, "_");
        break;
      }
    }

    const finalFileName = `Letter_${baseName}_Row${i + 1}.docx`;

    generatedFiles.push({
      fileName: finalFileName,
      blob,
      content: letterText // Keep text for final preview
    });

    if (progressCallback) {
      progressCallback(((i + 1) / total) * 100);
    }
  }

  return generatedFiles;
};

// Zip and download
export const downloadZip = async (generatedFiles) => {
  if (!generatedFiles || generatedFiles.length === 0) {
    throw new Error("No files to zip");
  }

  const zip = new JSZip();
  
  generatedFiles.forEach(file => {
    zip.file(file.fileName, file.blob);
  });

  const content = await zip.generateAsync({ type: "blob" });
  
  try {
    // Try to use the modern File System Access API (Chrome/Edge/Opera)
    if (window.showSaveFilePicker) {
      const handle = await window.showSaveFilePicker({
        suggestedName: "Merged_Letters.zip",
        types: [{
          description: "ZIP Archive",
          accept: { "application/zip": [".zip"] }
        }]
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
    } else {
      // Fallback for Firefox/Safari
      saveAs(content, "Merged_Letters.zip");
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error("Save picker failed, falling back to basic download:", err);
      saveAs(content, "Merged_Letters.zip");
    } else {
      throw new Error("User cancelled download");
    }
  }
};
