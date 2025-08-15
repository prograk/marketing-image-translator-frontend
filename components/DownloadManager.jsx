// src/components/DownloadManager.jsx
import React, { useState, useEffect } from 'react';
import { 
  Download, 
  CheckCircle, 
  Loader2, 
  FileImage,
  Package,
  Globe
} from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const DownloadManager = ({ sessionId, onReset }) => {
  const [translations, setTranslations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingAll, setDownloadingAll] = useState(false);

  // Language names mapping
  const languageNames = {
    'hi': 'Hindi',
    'mr': 'Marathi',
    'ta': 'Tamil',
    'kn': 'Kannada',
    'te': 'Telugu',
    'gu': 'Gujarati',
    'bn': 'Bengali',
    'pa': 'Punjabi',
    'ml': 'Malayalam',
    'ur': 'Urdu'
  };

  useEffect(() => {
    fetchTranslationStatus();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const fetchTranslationStatus = async () => {
    try {
      const response = await fetch(`http://localhost:8000/translation-status/${sessionId}`);
      if (response.ok) {
        const data = await response.json();
        setTranslations(data.translations || []);
      }
    } catch (error) {
      console.error('Failed to fetch translation status:', error);
      toast.error('Failed to load translations');
    } finally {
      setIsLoading(false);
    }
  };

  const downloadSingleImage = async (language, filename) => {
    try {
      const response = await fetch(`http://localhost:8000/download/${sessionId}/${language}`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `translated_${language}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(`Downloaded ${languageNames[language] || language} translation`);
    } catch (error) {
      console.error(`Download failed for ${language}:`, error);
      toast.error(`Failed to download ${languageNames[language] || language} translation`);
    }
  };

  const downloadAllImages = async () => {
    if (translations.length === 0) {
      toast.error('No translations available to download');
      return;
    }

    setDownloadingAll(true);
    
    try {
      // Download each image sequentially
      for (const translation of translations) {
        await downloadSingleImage(translation.language, translation.filename);
        // Small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      toast.success('All translations downloaded successfully!');
    } catch (error) {
      console.error('Batch download failed:', error);
      toast.error('Failed to download all images');
    } finally {
      setDownloadingAll(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="inline-flex p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-full mb-4">
          <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Translation Complete!
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {translations.length} {translations.length === 1 ? 'language' : 'languages'} processed successfully
        </p>
      </div>

      {/* Translation List */}
      {translations.length > 0 && (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Package className="w-4 h-4 mr-2" />
            TRANSLATED IMAGES
          </h3>
          
          <div className="space-y-3">
            {translations.map((translation) => (
              <div
                key={translation.language}
                className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {languageNames[translation.language] || translation.language}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {translation.region_count} text regions translated
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => downloadSingleImage(translation.language, translation.filename)}
                  className="px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={downloadAllImages}
          disabled={downloadingAll || translations.length === 0}
          className={clsx(
            'w-full px-8 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2',
            downloadingAll || translations.length === 0
              ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/25 hover:scale-105'
          )}
        >
          {downloadingAll ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Downloading...</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>Download All Images</span>
            </>
          )}
        </button>
        
        <button
          onClick={onReset}
          className="w-full px-8 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
        >
          Start New Translation
        </button>
      </div>

      {/* Tips */}
      <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <p className="text-sm text-blue-700 dark:text-blue-300">
          <strong>Tip:</strong> Images are saved with translated text in the same position and style as the original. 
          You can use these directly in your marketing campaigns!
        </p>
      </div>
    </div>
  );
};

export default DownloadManager;