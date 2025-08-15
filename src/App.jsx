// src/App.jsx
import React, { useState, useCallback, useMemo } from "react";
import { Toaster } from "react-hot-toast";
import ImageUploader from "../components/ImageUploader";
import TextRegionSelector from "../components/TextRegionSelector";
import ImagePreview from "../components/ImagePreview";
import TranslationControls from "../components/TranslationControls";
import ProgressSteps from "../components/ProgressSteps";
import DownloadManager from "../components/DownloadManager";
import {
  uploadImage,
  updateSelections,
  getSessionSummary,
} from "../services/api";
import {
  Upload,
  CheckSquare,
  Languages,
  Download,
  Sparkles,
  Menu,
  X,
  Sun,
  Moon,
  Github,
  Info,
} from "lucide-react";

const App = () => {
  // State management
  const [currentStep, setCurrentStep] = useState(1);
  const [sessionId, setSessionId] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [textRegions, setTextRegions] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageDimensions, setImageDimensions] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Steps configuration
  const steps = [
    {
      id: 1,
      name: "Upload",
      icon: Upload,
      description: "Upload marketing image",
    },
    {
      id: 2,
      name: "Select Text",
      icon: CheckSquare,
      description: "Choose text to translate",
    },
    {
      id: 3,
      name: "Translate",
      icon: Languages,
      description: "Select target languages",
    },
    {
      id: 4,
      name: "Download",
      icon: Download,
      description: "Get translated images",
    },
  ];

  // Handle image upload
  const handleImageUpload = useCallback(async (file) => {
    setIsProcessing(true);
    try {
      const response = await uploadImage(file);

      setSessionId(response.session_id);
      setImageData(response.image_url);
      setTextRegions(response.text_regions);
      setImageDimensions(response.image_dimensions);

      // Auto-select regions based on smart detection
      const autoSelected = new Set();
      response.text_regions.forEach((region) => {
        if (
          region.selected_for_translation &&
          !region.metadata.is_likely_brand &&
          !region.metadata.has_trademark
        ) {
          autoSelected.add(region.id);
        }
      });
      setSelectedRegions(autoSelected);

      setCurrentStep(2);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Handle region selection toggle
  const toggleRegionSelection = useCallback((regionId) => {
    setSelectedRegions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(regionId)) {
        newSet.delete(regionId);
      } else {
        newSet.add(regionId);
      }
      return newSet;
    });
  }, []);

  // Handle select all / deselect all
  const handleSelectAll = useCallback(
    (selectAll) => {
      if (selectAll) {
        const allIds = textRegions.map((r) => r.id);
        setSelectedRegions(new Set(allIds));
      } else {
        setSelectedRegions(new Set());
      }
    },
    [textRegions]
  );

  // Calculate statistics
  const statistics = useMemo(() => {
    const total = textRegions.length;
    const selected = selectedRegions.size;
    const brands = textRegions.filter((r) => r.metadata.is_likely_brand).length;
    const trademarks = textRegions.filter(
      (r) => r.metadata.has_trademark
    ).length;

    return { total, selected, brands, trademarks };
  }, [textRegions, selectedRegions]);

  return (
    <div className={`min-h-screen ${darkMode ? "dark" : ""}`}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-900 dark:to-blue-950 transition-colors duration-300">
        <Toaster
          position="top-right"
          toastOptions={{
            className: "dark:bg-gray-800 dark:text-white",
            style: {
              borderRadius: "10px",
              background: darkMode ? "#1f2937" : "#fff",
              color: darkMode ? "#fff" : "#333",
            },
          }}
        />

        {/* Compact Header */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 border-b border-gray-200/50 dark:border-gray-700/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14">
              {/* Logo and Title */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <Menu className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                </button>

                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h1 className="text-base font-bold text-gray-900 dark:text-white">
                      Image Translator
                    </h1>
                  </div>
                </div>
              </div>

              {/* Right Controls */}
              <div className="flex items-center space-x-2">
                {sessionId && (
                  <div className="hidden sm:flex items-center px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-full">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse mr-1.5"></div>
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                      Active
                    </span>
                  </div>
                )}

                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  {darkMode ? (
                    <Sun className="w-4 h-4 text-yellow-500" />
                  ) : (
                    <Moon className="w-4 h-4 text-gray-600" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Compact Progress Bar */}
        <div className="sticky top-14 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200/30 dark:border-gray-700/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <ProgressSteps steps={steps} currentStep={currentStep} />
          </div>
        </div>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            {/* Step 1: Upload */}
            {currentStep === 1 && (
              <div className="p-6">
                <div className="max-w-3xl mx-auto">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Upload Marketing Image
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Upload an image with text to translate. AI will detect
                      text regions automatically.
                    </p>
                  </div>

                  <ImageUploader
                    onUpload={handleImageUpload}
                    isProcessing={isProcessing}
                  />

                  {/* Compact Feature Cards */}
                  <div className="grid grid-cols-3 gap-3 mt-6">
                    {[
                      {
                        icon: CheckSquare,
                        title: "Smart Detection",
                        color: "text-green-600",
                      },
                      {
                        icon: Languages,
                        title: "10+ Languages",
                        color: "text-blue-600",
                      },
                      {
                        icon: Sparkles,
                        title: "Style Preserved",
                        color: "text-purple-600",
                      },
                    ].map((feature, idx) => (
                      <div
                        key={idx}
                        className="text-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
                      >
                        <feature.icon
                          className={`w-5 h-5 ${feature.color} mx-auto mb-1`}
                        />
                        <h3 className="font-medium text-gray-900 dark:text-white text-xs">
                          {feature.title}
                        </h3>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Select Text */}
            {currentStep === 2 && (
              <div className="flex flex-col xl:grid xl:grid-cols-5 gap-4 p-4">
                {/* Left: Image Preview */}
                <div className="xl:col-span-3 order-2 xl:order-1">
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Image Preview
                      </h2>
                      <div className="flex items-center gap-2 text-xs">
                        {imageDimensions && (
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                            {imageDimensions.width} × {imageDimensions.height}px
                          </span>
                        )}
                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full">
                          {statistics.total} regions
                        </span>
                      </div>
                    </div>

                    <ImagePreview
                      imageUrl={imageData}
                      textRegions={textRegions}
                      selectedRegions={selectedRegions}
                      onRegionClick={toggleRegionSelection}
                      dimensions={imageDimensions}
                    />
                  </div>
                </div>

                {/* Right: Text Region List */}
                <div className="xl:col-span-2 order-1 xl:order-2">
                  <div className="p-4 bg-white dark:bg-gray-800/80 rounded-xl h-full">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Text Regions
                      </h2>
                      <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs">
                        {statistics.selected} selected
                      </span>
                    </div>

                    <TextRegionSelector
                      regions={textRegions}
                      selectedRegions={selectedRegions}
                      onToggleRegion={toggleRegionSelection}
                      onSelectAll={handleSelectAll}
                      statistics={statistics}
                    />

                    {/* Action Buttons */}
                    <div className="flex justify-between gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <button
                        onClick={() => setCurrentStep(1)}
                        className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50"
                      >
                        ← Back
                      </button>

                      <button
                        onClick={async () => {
                          // Save selections to backend before proceeding
                          try {
                            const response = await fetch(
                              "http://localhost:8000/save-selections",
                              {
                                method: "POST",
                                headers: {
                                  "Content-Type": "application/json",
                                },
                                body: JSON.stringify({
                                  session_id: sessionId,
                                  selected_regions: Array.from(selectedRegions),
                                }),
                              }
                            );

                            if (response.ok) {
                              const result = await response.json();
                              console.log("Selections saved:", result);
                              setCurrentStep(3);
                            } else {
                              console.error("Failed to save selections");
                              alert(
                                "Failed to save selections. Please try again."
                              );
                            }
                          } catch (error) {
                            console.error("Error saving selections:", error);
                            alert("Error saving selections. Please try again.");
                          }
                        }}
                        disabled={selectedRegions.size === 0}
                        className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 text-sm"
                      >
                        Continue →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Translation Settings */}
            {currentStep === 3 && (
              <div className="p-6">
                <div className="max-w-3xl mx-auto">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Translation Settings
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Choose target languages and customize translation
                      preferences.
                    </p>
                  </div>

                  <TranslationControls
                    sessionId={sessionId}
                    selectedRegions={selectedRegions}
                    textRegions={textRegions}
                    onBack={() => setCurrentStep(2)}
                    onComplete={() => setCurrentStep(4)}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Download */}
            {currentStep === 4 && (
              <div className="p-6">
                <div className="max-w-3xl mx-auto">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      Download Results
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Your translated images are ready for download.
                    </p>
                  </div>

                  <DownloadManager
                    sessionId={sessionId}
                    onReset={() => {
                      setCurrentStep(1);
                      setSessionId(null);
                      setImageData(null);
                      setTextRegions([]);
                      setSelectedRegions(new Set());
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Compact Help Button */}
        <div className="fixed bottom-4 right-4 z-50">
          <button className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200">
            <Info className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
