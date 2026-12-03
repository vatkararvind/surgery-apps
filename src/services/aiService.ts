import { GoogleGenAI, Type } from "@google/genai";
import { UploadedFile, PatientDetails, ImageCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeFiles(files: UploadedFile[]): Promise<{
  details: Partial<PatientDetails>;
  categorizations: { id: string; category: ImageCategory }[];
}> {
  if (files.length === 0) return { details: {}, categorizations: [] };

  const parts = [];
  
  for (const f of files) {
    const base64 = await fileToBase64(f.file);
    const mimeType = f.file.type;
    
    parts.push({
      text: `File ID: ${f.id}`
    });
    
    parts.push({
      inlineData: {
        data: base64.split(',')[1],
        mimeType,
      }
    });
  }

  parts.push({
    text: `Analyze these medical files (images, x-rays, and documents). 
    1. Extract the following patient information if available: Name, Age, Sex, Identifying Number (if any), Diagnosis, Surgery Done, Date of Surgery (YYYY-MM-DD), and any other relevant details from OCR.
    2. For each file provided, suggest a category from the following options: 'pre-op', 'intra-op', 'post-op'.
       - 'pre-op': Photos of the patient or condition before surgery, pre-op X-rays, MRI, lab reports, clinical notes, investigations.
       - 'intra-op': Photos taken during the surgery (showing surgical site, instruments, etc.), and intra-op X-rays.
       - 'post-op': Photos of the patient or condition after surgery, and post-op X-rays.
    
    Return the data in JSON format.`
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            details: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Patient Name" },
                age: { type: Type.STRING, description: "Patient Age" },
                sex: { type: Type.STRING, description: "Patient Sex" },
                identifyingNumber: { type: Type.STRING, description: "Identifying Number (if any)" },
                diagnosis: { type: Type.STRING, description: "Diagnosis" },
                surgeryDone: { type: Type.STRING, description: "Surgery Done" },
                dateOfSurgery: { type: Type.STRING, description: "Date of Surgery (YYYY-MM-DD)" },
                otherDetails: { type: Type.STRING, description: "Rest of the findings from OCR" },
              }
            },
            categorizations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "The File ID provided in the prompt" },
                  category: { type: Type.STRING, description: "Suggested category: 'pre-op', 'intra-op', or 'post-op'" }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    return { details: {}, categorizations: [] };
  } catch (error) {
    console.error("Error analyzing files:", error);
    throw new Error("Failed to analyze files. Please try again.");
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}
