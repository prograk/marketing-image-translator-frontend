// src/components/ImageUploader.jsx
import React, { useState, useCallback } from 'react';
import { Upload, Image, X, FileImage, Loader2, CloudUpload, Zap, FileCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const ImageUploader = ({ onUpload, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);

  // File validation
  const validateFile = (file) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, WebP, BMP)');
      return false;
    }

    if (file.size > maxSize) {
      toast.error('File size must be less than 10MB');
      return false;
    }

    return true;
  };

  // Handle file selection
  const handleFile = useCallback((file) => {
    if (!validateFile(file)) return;

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);

    setFileName(file.name);
    setFileSize((file.size / 1024 / 1024).toFixed(2)); // Convert to MB

    // Call parent handler
    onUpload(file);
  }, [onUpload]);

  // Handle drag events
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  // Handle file input change
  const handleFileInput = useCallback((e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  // Clear preview
  const clearPreview = useCallback(() => {
    setPreviewUrl(null);
    setFileName('');
    setFileSize(0);
  }, []);

  return (
    <div className="w-full">
      {!previewUrl ? (
        <div
          className={clsx(
            'relative rounded-2xl transition-all duration-300',
            isDragging
              ? 'scale-105'
              : 'scale-100',
            isProcessing && 'opacity-50 cursor-not-allowed'
          )}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept="image/*"
            onChange={handleFileInput}
            disabled={isProcessing}
          />

          {/* Animated Border */}
          <div className={clsx(
            'absolute -inset-0.5 rounded-2xl opacity-75 blur-sm transition-all duration-300',
            isDragging
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse'
              : 'bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600'
          )} />

          {/* Main Upload Area */}
          <label
            htmlFor="file-upload"
            className={clsx(
              'relative flex flex-col items-center justify-center cursor-pointer rounded-xl p-8',
              'bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-850',
              'border-2 border-transparent hover:scale-[1.01] transition-all duration-200',
              isProcessing && 'cursor-not-allowed hover:scale-100'
            )}
          >
            {isProcessing ? (
              <div className="text-center">
                <div className="relative mb-4">
                  <Loader2 className="w-12 h-12 text-blue-600 dark:text-blue-400 animate-spin mx-auto" />
                </div>
                <p className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                  Processing image...
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  AI is detecting text regions
                </p>
              </div>
            ) : (
              <>
                {/* Icon */}
                <div className="relative mb-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                    <CloudUpload className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                {/* Text */}
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2 text-center">
                  Drop image here or click to browse
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center">
                  JPEG, PNG, WebP, BMP • Max 10MB
                </p>

                {/* Browse Button */}
                <button
                  type="button"
                  onClick={() => document.getElementById('file-upload').click()}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 text-sm"
                >
                  Choose File
                </button>
              </>
            )}
          </label>
        </div>
      ) : (
        <div className="relative">
          {/* Image Preview Card */}
          <div className="relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 p-1">
            <div className="rounded-lg overflow-hidden bg-white dark:bg-gray-900">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-auto max-h-64 object-contain"
              />
            </div>
            
            {/* Processing Overlay */}
            {isProcessing && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-xl">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-xl">
                  <div className="flex flex-col items-center text-center">
                    <Loader2 className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin mb-3" />
                    <p className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                      Analyzing...
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Detecting text regions
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* File Info Card */}
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 min-w-0 flex-1">
                <div className="p-1.5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex-shrink-0">
                  <FileCheck className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {fileName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {fileSize} MB
                  </p>
                </div>
              </div>
              
              {!isProcessing && (
                <button
                  onClick={clearPreview}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors hover:scale-110 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;