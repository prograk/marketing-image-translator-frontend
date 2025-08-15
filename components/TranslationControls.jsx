import React, { useState } from 'react';
import {
  Loader2, 
  CheckCircle,
  Sparkles,
  Settings,
  ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const TranslationControls = ({ 
  sessionId, 
  selectedRegions, 
  textRegions,
  onBack,
  onComplete 
}) => {
  const [selectedLanguages, setSelectedLanguages] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedLanguages, setProcessedLanguages] = useState([]);
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_OPENROUTER_API_KEY || '');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [preserveStyling, setPreserveStyling] = useState(true);
  const [modelSelection, setModelSelection] = useState('gpt-4');

  // Available languages
  const languages = [
    { code: 'hi', name: 'Hindi', script: 'हिन्दी' },
    { code: 'mr', name: 'Marathi', script: 'मराठी' },
    { code: 'ta', name: 'Tamil', script: 'தமிழ்' },
    { code: 'kn', name: 'Kannada', script: 'ಕನ್ನಡ' },
    { code: 'te', name: 'Telugu', script: 'తెలుగు' },
    { code: 'gu', name: 'Gujarati', script: 'ગુજરાતી' },
    { code: 'bn', name: 'Bengali', script: 'বাংলা' },
    { code: 'pa', name: 'Punjabi', script: 'ਪੰਜਾਬੀ' },
    { code: 'ml', name: 'Malayalam', script: 'മലയാളം' },
    { code: 'ur', name: 'Urdu', script: 'اردو' }
  ];

  // Available models for OpenRouter
  const models = [
    { value: 'gpt-4', name: 'GPT-4', provider: 'OpenAI' },
    { value: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'Anthropic' },
    { value: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'OpenAI' },
    { value: 'google/gemini-pro', name: 'Gemini Pro', provider: 'Google' }
  ];

  // Toggle language selection
  const toggleLanguage = (langCode) => {
    setSelectedLanguages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(langCode)) {
        newSet.delete(langCode);
      } else {
        newSet.add(langCode);
      }
      return newSet;
    });
  };

  // Process translations
  const handleTranslate = async () => {
    // Allow testing without API key
    if (!apiKey) {
      const proceed = window.confirm(
        'No API key provided. Would you like to continue with mock translations for testing?'
      );
      if (!proceed) {
        setShowApiKeyInput(true);
        return;
      }
    }

    if (selectedLanguages.size === 0) {
      toast.error('Please select at least one target language');
      return;
    }

    setIsProcessing(true);

    try {
      const languages = Array.from(selectedLanguages);
      
      // Create form data for the API call
      for (let i = 0; i < languages.length; i++) {
        const lang = languages[i];
        const formData = new FormData();
        formData.append('session_id', sessionId);
        formData.append('target_language', lang);
        formData.append('api_key', apiKey || '');
        formData.append('model', modelSelection);

        try {
          // Call the translation API
          const response = await fetch('http://localhost:8000/translate', {
            method: 'POST',
            body: formData
          });

          if (!response.ok) {
            throw new Error(`Translation failed for ${lang}`);
          }

          const result = await response.json();
          
          if (result.success) {
            setProcessedLanguages(prev => [...prev, lang]);
            toast.success(`Translated to ${languages.find(l => l.code === lang)?.name}`);
          } else {
            toast.error(`Failed to translate to ${languages.find(l => l.code === lang)?.name}`);
          }
        } catch (error) {
          console.error(`Translation error for ${lang}:`, error);
          toast.error(`Failed to translate to ${languages.find(l => l.code === lang)?.name}`);
        }
      }

      // After all translations complete
      setTimeout(() => {
        toast.success('All translations completed!');
        onComplete();
      }, 500);

    } catch (error) {
      toast.error('Translation failed. Please try again.');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Calculate selected text stats
  const selectedTextRegions = textRegions.filter(r => selectedRegions.has(r.id));
  const totalWords = selectedTextRegions.reduce((sum, r) => sum + r.text.split(' ').length, 0);
  const totalChars = selectedTextRegions.reduce((sum, r) => sum + r.text.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Translation Settings
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Configure translation options and select target languages
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Selected Regions</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {selectedRegions.size}
          </p>
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Words</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {totalWords}
          </p>
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Characters</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {totalChars}
          </p>
        </div>
      </div>

      {/* API Key Input */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            OpenRouter API Key
          </label>
          <button
            onClick={() => setShowApiKeyInput(!showApiKeyInput)}
            className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700"
          >
            {showApiKeyInput ? 'Hide' : 'Configure'}
          </button>
        </div>
        
        {showApiKeyInput && (
          <div className="space-y-3">
            <input
              type="password"
              placeholder="sk-or-v1-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            
            {/* Model Selection */}
            <select
              value={modelSelection}
              onChange={(e) => setModelSelection(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {models.map(model => (
                <option key={model.value} value={model.value}>
                  {model.name} ({model.provider})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Language Selection */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Select Target Languages
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {languages.map(lang => {
            const isSelected = selectedLanguages.has(lang.code);
            const isProcessed = processedLanguages.includes(lang.code);
            
            return (
              <button
                key={lang.code}
                onClick={() => toggleLanguage(lang.code)}
                disabled={isProcessing}
                className={clsx(
                  'relative p-3 rounded-lg border-2 transition-all',
                  isProcessed
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600',
                  isProcessing && 'opacity-50 cursor-not-allowed'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <p className={clsx(
                      'font-medium',
                      isSelected || isProcessed
                        ? 'text-gray-900 dark:text-white'
                        : 'text-gray-700 dark:text-gray-300'
                    )}>
                      {lang.name}
                    </p>
                    <p className="text-lg mt-1">{lang.script}</p>
                  </div>
                  
                  {isProcessed && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Advanced Options */}
      <div className="space-y-3">
        <button
          onClick={() => setPreserveStyling(!preserveStyling)}
          className="flex items-center justify-between w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
        >
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Preserve text styling
            </span>
          </div>
          <div className={clsx(
            'w-11 h-6 rounded-full transition-colors',
            preserveStyling ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'
          )}>
            <div className={clsx(
              'w-5 h-5 bg-white rounded-full shadow-sm transition-transform',
              preserveStyling ? 'translate-x-5' : 'translate-x-0.5',
              'transform mt-0.5'
            )} />
          </div>
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4">
        <button
          onClick={onBack}
          disabled={isProcessing}
          className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          ← Back to Selection
        </button>
        
        <button
          onClick={handleTranslate}
          disabled={isProcessing || selectedLanguages.size === 0}
          className={clsx(
            'px-6 py-2 rounded-lg font-medium transition-all flex items-center space-x-2',
            isProcessing
              ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
              : 'bg-primary-500 hover:bg-primary-600 text-white'
          )}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Processing {processedLanguages.length}/{selectedLanguages.size}...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Start Translation</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default TranslationControls;