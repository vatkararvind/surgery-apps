import React, { useState, useCallback } from 'react';
import { UploadedFile, PatientDetails, ImageCategory } from './types';
import { ImageUploader } from './components/ImageUploader';
import { PatientDetailsForm } from './components/PatientDetailsForm';
import { ImageGallery } from './components/ImageGallery';
import { analyzeFiles } from './services/aiService';
import { generatePresentation } from './services/pptService';
import { convertPdfToImages } from './utils/pdfUtils';
import { exportToSheet } from './utils/sheetUtils';
import { Stethoscope, FileText, Wand2, Download, Loader2, Table } from 'lucide-react';

export default function App() {
  const [images, setImages] = useState<UploadedFile[]>([]);
  const [details, setDetails] = useState<PatientDetails>({
    name: '',
    age: '',
    sex: '',
    diagnosis: '',
    surgeryDone: '',
    dateOfSurgery: ''
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = useCallback(async (files: File[]) => {
    setIsUploading(true);
    try {
      const allFiles: File[] = [];
      
      for (const file of files) {
        if (file.type === 'application/pdf') {
          const pdfImages = await convertPdfToImages(file);
          allFiles.push(...pdfImages);
        } else {
          allFiles.push(file);
        }
      }

      const newImages = allFiles.map(file => ({
        id: Math.random().toString(36).substring(7),
        file,
        previewUrl: URL.createObjectURL(file),
        category: 'pre-op' as ImageCategory,
        isPdf: file.type === 'application/pdf'
      }));
      
      setImages(prev => [...prev, ...newImages]);
      
      // Automatically analyze newly uploaded files
      if (newImages.length > 0) {
        setIsAnalyzing(true);
        try {
          const { details: extracted, categorizations } = await analyzeFiles(newImages);
          setDetails(prev => ({
            ...prev,
            name: extracted.name || prev.name,
            age: extracted.age || prev.age,
            sex: extracted.sex || prev.sex,
            identifyingNumber: extracted.identifyingNumber || prev.identifyingNumber,
            diagnosis: extracted.diagnosis || prev.diagnosis,
            surgeryDone: extracted.surgeryDone || prev.surgeryDone,
            dateOfSurgery: extracted.dateOfSurgery || prev.dateOfSurgery,
            otherDetails: extracted.otherDetails || prev.otherDetails,
          }));
          
          if (categorizations && categorizations.length > 0) {
            setImages(prev => prev.map(img => {
              const cat = categorizations.find(c => c.id === img.id);
              if (cat && ['pre-op', 'intra-op', 'post-op'].includes(cat.category)) {
                return { ...img, category: cat.category as ImageCategory };
              }
              return img;
            }));
          }
        } catch (error) {
          console.error("Failed to auto-analyze new files:", error);
        } finally {
          setIsAnalyzing(false);
        }
      }
    } catch (error) {
      console.error("Error processing files:", error);
      alert("Failed to process some files. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleCategoryChange = useCallback((id: string, category: ImageCategory) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, category } : img));
  }, []);

  const handleRemoveImage = useCallback((id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  }, []);

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setIsAnalyzing(true);
    try {
      const { details: extracted, categorizations } = await analyzeFiles(images);
      setDetails(prev => ({
        ...prev,
        name: extracted.name || prev.name,
        age: extracted.age || prev.age,
        sex: extracted.sex || prev.sex,
        identifyingNumber: extracted.identifyingNumber || prev.identifyingNumber,
        diagnosis: extracted.diagnosis || prev.diagnosis,
        surgeryDone: extracted.surgeryDone || prev.surgeryDone,
        dateOfSurgery: extracted.dateOfSurgery || prev.dateOfSurgery,
        otherDetails: extracted.otherDetails || prev.otherDetails,
      }));
      
      if (categorizations && categorizations.length > 0) {
        setImages(prev => prev.map(img => {
          const cat = categorizations.find(c => c.id === img.id);
          if (cat && ['pre-op', 'intra-op', 'post-op'].includes(cat.category)) {
            return { ...img, category: cat.category as ImageCategory };
          }
          return img;
        }));
      }
    } catch (error) {
      alert("Failed to analyze files. Please try again.");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGeneratePPT = async () => {
    setIsGenerating(true);
    try {
      await generatePresentation(details, images);
    } catch (error) {
      alert("Failed to generate presentation.");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">SurgiLog</h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleAnalyze}
              disabled={images.length === 0 || isAnalyzing}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              Re-Analyze All
            </button>
            <button
              onClick={() => exportToSheet(details)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors shadow-sm"
            >
              <Table className="w-4 h-4" />
              Export Sheet
            </button>
            <button
              onClick={handleGeneratePPT}
              disabled={isGenerating}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Export PPT
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Upload & Details */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                Upload Media
                {isUploading && <Loader2 className="w-4 h-4 animate-spin text-blue-500 ml-2" />}
              </h2>
              <ImageUploader onUpload={handleUpload} />
            </div>

            <PatientDetailsForm details={details} onChange={setDetails} />
          </div>

          {/* Right Column: Gallery */}
          <div className="lg:col-span-2">
            <ImageGallery 
              images={images} 
              onCategoryChange={handleCategoryChange}
              onRemove={handleRemoveImage}
            />
          </div>
        </div>

      </main>
    </div>
  );
}
