import { Document, Packer, Paragraph, TextRun } from "docx";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// Generate a DOCX blob from raw text
export const createDocxBlob = async (text) => {
  // Split paragraph by newlines
  const paragraphs = text.split("\n").map(pText => {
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
export const generateLetters = async (excelData, templateText, headers, progressCallback) => {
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
    let customName = `Letter_${i + 1}`;
    
    for (const key of possibleNameKeys) {
      const matchKey = headers.find(h => h.toLowerCase().includes(key.toLowerCase()));
      if (matchKey && row[matchKey]) {
        customName = `Letter_${row[matchKey]}`.replace(/[^a-zA-Z0-9_\-]/g, "_");
        break;
      }
    }

    generatedFiles.push({
      fileName: `${customName}.docx`,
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
  const zip = new JSZip();
  
  generatedFiles.forEach(file => {
    zip.file(file.fileName, file.blob);
  });

  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, "Merged_Letters.zip");
};
