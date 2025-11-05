import React, { useState, useRef } from 'react';
import { UploadIcon } from './Icons';

export interface FileUploadTranslations {
  dragAndDrop: string;
  or: string;
  selectFile: string;
  fileUploadConstraints: string;
}

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
  disabled: boolean;
  translations: FileUploadTranslations;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled, translations }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFiles = (files: FileList | null) => {
    if (files && files.length > 0) {
      const pdfFiles = Array.from(files).filter(file => file.type === 'application/pdf');
      if (pdfFiles.length > 0) {
        onFileSelect(pdfFiles);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset to allow re-selecting the same file(s)
    if (e.target) {
      e.target.value = ''; 
    }
  };
  
  const handleButtonClick = () => {
    // Programmatically click the hidden file input
    fileInputRef.current?.click();
  };

  return (
    <div
      title={translations.dragAndDrop}
      className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
        disabled ? 'bg-gray-100 cursor-not-allowed' :
        isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'
      }`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center justify-center space-y-4 text-gray-500">
        <UploadIcon className="w-12 h-12 text-gray-400" />
        <p className="text-lg">{translations.dragAndDrop}</p>
        <p>{translations.or}</p>
        <button
          type="button"
          onClick={handleButtonClick}
          disabled={disabled}
          title={translations.selectFile}
          className={`px-6 py-2 text-white font-medium rounded-lg cursor-pointer transition-colors ${
            disabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {translations.selectFile}
        </button>
        <input 
          ref={fileInputRef}
          id="file-upload" 
          type="file" 
          accept="application/pdf" 
          className="hidden" 
          onChange={handleFileChange} 
          disabled={disabled} 
          multiple 
        />
        <p 
          className="text-sm text-gray-400 mt-2"
          title={translations.fileUploadConstraints}
        >
          {translations.fileUploadConstraints}
        </p>
      </div>
    </div>
  );
};

export default FileUpload;