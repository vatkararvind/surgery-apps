import React from 'react';
import { UploadedFile, ImageCategory } from '../types';
import { Trash2, Image as ImageIcon, FileText } from 'lucide-react';

interface ImageGalleryProps {
  images: UploadedFile[];
  onCategoryChange: (id: string, category: ImageCategory) => void;
  onRemove: (id: string) => void;
}

export function ImageGallery({ images, onCategoryChange, onRemove }: ImageGalleryProps) {
  if (images.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center justify-center">
        <ImageIcon className="h-16 w-16 text-gray-200 mb-4" />
        <h3 className="text-lg font-medium text-gray-500">No files uploaded yet</h3>
        <p className="text-sm text-gray-400 mt-2">Upload images or PDFs to start categorizing</p>
      </div>
    );
  }

  const categories: { value: ImageCategory; label: string }[] = [
    { value: 'pre-op', label: 'Pre-Op' },
    { value: 'intra-op', label: 'Intra-Op' },
    { value: 'post-op', label: 'Post-Op' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Uploaded Files</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((img) => (
          <div key={img.id} className="group relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 flex flex-col">
            <div className="aspect-square w-full relative overflow-hidden bg-gray-100 flex items-center justify-center">
              {img.isPdf ? (
                <div className="flex flex-col items-center justify-center p-4 text-center">
                  <FileText className="w-12 h-12 text-red-500 mb-2" />
                  <span className="text-xs text-gray-600 break-all line-clamp-2">{img.file.name}</span>
                </div>
              ) : (
                <img
                  src={img.previewUrl}
                  alt="Uploaded preview"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <button
                onClick={() => onRemove(img.id)}
                className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                title="Remove file"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 border-t border-gray-200">
              <select
                value={img.category}
                onChange={(e) => onCategoryChange(img.id, e.target.value as ImageCategory)}
                className="w-full text-sm py-1.5 px-2 bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
