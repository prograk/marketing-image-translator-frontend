import React, { useState, useMemo } from 'react';
import {
  Type, 
  Shield,
  AlertCircle,
  CheckSquare,
  Square,
  Filter,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import clsx from 'clsx';

const TextRegionSelector = ({ 
  regions, 
  selectedRegions, 
  onToggleRegion, 
  onSelectAll,
  statistics 
}) => {
  const [filterType, setFilterType] = useState('all');
  const [expandedRegions, setExpandedRegions] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  // Filter regions based on type and search
  const filteredRegions = useMemo(() => {
    let filtered = regions;

    // Apply type filter
    switch (filterType) {
      case 'selected':
        filtered = filtered.filter(r => selectedRegions.has(r.id));
        break;
      case 'brands':
        filtered = filtered.filter(r => r.metadata.is_likely_brand || r.metadata.has_trademark);
        break;
      case 'content':
        filtered = filtered.filter(r => !r.metadata.is_likely_brand && !r.metadata.has_trademark);
        break;
    }

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(r => 
        r.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [regions, filterType, searchQuery, selectedRegions]);

  // Toggle expanded state for a region
  const toggleExpanded = (regionId) => {
    setExpandedRegions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(regionId)) {
        newSet.delete(regionId);
      } else {
        newSet.add(regionId);
      }
      return newSet;
    });
  };

  // Get confidence level color
  const getConfidenceColor = (confidence) => {
    if (confidence > 0.9) return 'text-green-600 dark:text-green-400';
    if (confidence > 0.7) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  // Get script type icon
  const getScriptIcon = (scriptType) => {
    switch (scriptType) {
      case 'devanagari':
        return 'अ';
      case 'tamil':
        return 'த';
      case 'kannada':
        return 'ಕ';
      default:
        return 'A';
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-2">
          {[
            { value: 'all', label: 'All', count: regions.length },
            { value: 'selected', label: 'Selected', count: selectedRegions.size },
            { value: 'brands', label: 'Brands', count: statistics.brands },
            { value: 'content', label: 'Content', count: regions.length - statistics.brands }
          ].map(filter => (
            <button
              key={filter.value}
              onClick={() => setFilterType(filter.value)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                filterType === filter.value
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              )}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Select All / Deselect All */}
      <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
        <button
          onClick={() => onSelectAll(true)}
          className="flex items-center space-x-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Select All</span>
        </button>
        
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {selectedRegions.size} of {regions.length} selected
        </span>
        
        <button
          onClick={() => onSelectAll(false)}
          className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <Square className="w-4 h-4" />
          <span>Deselect All</span>
        </button>
      </div>

      {/* Text Regions List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredRegions.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No text regions found</p>
          </div>
        ) : (
          filteredRegions.map((region) => {
            const isSelected = selectedRegions.has(region.id);
            const isExpanded = expandedRegions.has(region.id);
            
            return (
              <div
                key={region.id}
                className={clsx(
                  'border rounded-lg transition-all',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                )}
              >
                <div className="p-4">
                  <div className="flex items-start space-x-3">
                    {/* Checkbox */}
                    <button
                      onClick={() => onToggleRegion(region.id)}
                      className="mt-0.5 flex-shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-primary-500" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400" />
                      )}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Text */}
                      <div className="flex items-start justify-between">
                        <p className={clsx(
                          'text-sm font-medium break-words',
                          isSelected
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-700 dark:text-gray-300'
                        )}>
                          {region.text}
                        </p>
                        
                        {/* Expand/Collapse Button */}
                        <button
                          onClick={() => toggleExpanded(region.id)}
                          className="ml-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {/* Confidence */}
                        <span className={clsx(
                          'text-xs font-medium',
                          getConfidenceColor(region.confidence)
                        )}>
                          {(region.confidence * 100).toFixed(0)}%
                        </span>

                        {/* Script Type */}
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                          <span className="font-bold mr-1">
                            {getScriptIcon(region.metadata.script_type)}
                          </span>
                          {region.metadata.script_type}
                        </span>

                        {/* Brand Badge */}
                        {region.metadata.is_likely_brand && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                            <Shield className="w-3 h-3 mr-1" />
                            Brand
                          </span>
                        )}

                        {/* Trademark Badge */}
                        {region.metadata.has_trademark && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                            ®™
                          </span>
                        )}

                        {/* Uppercase Badge */}
                        {region.style.is_uppercase && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                            <Type className="w-3 h-3 mr-1" />
                            CAPS
                          </span>
                        )}
                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-gray-500 dark:text-gray-400">Position:</span>
                              <span className="ml-1 text-gray-700 dark:text-gray-300">
                                ({region.bbox.x}, {region.bbox.y})
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500 dark:text-gray-400">Size:</span>
                              <span className="ml-1 text-gray-700 dark:text-gray-300">
                                {region.bbox.width} × {region.bbox.height}px
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500 dark:text-gray-400">Font Size:</span>
                              <span className="ml-1 text-gray-700 dark:text-gray-300">
                                ~{region.style.estimated_font_size}px
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500 dark:text-gray-400">Color:</span>
                              <span 
                                className="ml-1 inline-block w-4 h-4 rounded border border-gray-300"
                                style={{ backgroundColor: region.style.text_color }}
                                title={region.style.text_color}
                              />
                            </div>
                          </div>

                          {/* Translation Note */}
                          <div className="flex items-start space-x-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                            <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-yellow-700 dark:text-yellow-300">
                              {region.metadata.is_likely_brand 
                                ? "Detected as brand name. Consider preserving original text."
                                : "Will be translated to selected target languages."}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TextRegionSelector;