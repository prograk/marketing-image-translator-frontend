import React, { useRef, useEffect, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCw } from 'lucide-react';

const ImagePreview = ({ 
  imageUrl, 
  textRegions, 
  selectedRegions, 
  onRegionClick
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [, setPosition] = useState({ x: 0, y: 0 });
  // const [isDragging, setIsDragging] = useState(false);
  // const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Load and draw image with overlays
  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Set canvas dimensions
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw image
      ctx.drawImage(img, 0, 0);
      
      // Draw text region overlays
      textRegions.forEach(region => {
        const isSelected = selectedRegions.has(region.id);
        const isHovered = hoveredRegion === region.id;
        
        // Set overlay style
        if (isHovered) {
          ctx.strokeStyle = '#3B82F6';
          ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
          ctx.lineWidth = 3;
        } else if (isSelected) {
          ctx.strokeStyle = '#10B981';
          ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
          ctx.lineWidth = 2;
        } else if (region.metadata.is_likely_brand) {
          ctx.strokeStyle = '#EF4444';
          ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
          ctx.lineWidth = 2;
        } else {
          ctx.strokeStyle = '#6B7280';
          ctx.fillStyle = 'rgba(107, 114, 128, 0.05)';
          ctx.lineWidth = 1;
        }
        
        // Draw polygon if available, otherwise rectangle
        if (region.polygon && region.polygon.length > 0) {
          ctx.beginPath();
          ctx.moveTo(region.polygon[0][0], region.polygon[0][1]);
          region.polygon.forEach(point => {
            ctx.lineTo(point[0], point[1]);
          });
          ctx.closePath();
        } else {
          // Draw rectangle
          ctx.beginPath();
          ctx.rect(
            region.bbox.x,
            region.bbox.y,
            region.bbox.width,
            region.bbox.height
          );
        }
        
        // Fill and stroke
        ctx.fill();
        ctx.stroke();
        
        // Draw label
        if (isHovered || isSelected) {
          const label = isSelected ? '✓ Selected' : region.text.substring(0, 20) + '...';
          const labelX = region.bbox.x;
          const labelY = region.bbox.y - 5;
          
          // Label background
          ctx.fillStyle = isSelected ? '#10B981' : '#3B82F6';
          const textMetrics = ctx.measureText(label);
          ctx.fillRect(
            labelX - 2,
            labelY - 16,
            textMetrics.width + 8,
            20
          );
          
          // Label text
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '12px sans-serif';
          ctx.fillText(label, labelX + 2, labelY);
        }
      });
      
      setImageLoaded(true);
    };

    img.src = imageUrl;
  }, [imageUrl, textRegions, selectedRegions, hoveredRegion]);

  // Handle region click
  const handleCanvasClick = (e) => {
    if (!canvasRef.current || !imageLoaded) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    // Check which region was clicked
    for (const region of textRegions) {
      if (
        x >= region.bbox.x &&
        x <= region.bbox.x + region.bbox.width &&
        y >= region.bbox.y &&
        y <= region.bbox.y + region.bbox.height
      ) {
        onRegionClick(region.id);
        break;
      }
    }
  };

  // Handle mouse move for hover effects
  const handleMouseMove = (e) => {
    if (!canvasRef.current || !imageLoaded) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    // Check which region is hovered
    let hoveredId = null;
    for (const region of textRegions) {
      if (
        x >= region.bbox.x &&
        x <= region.bbox.x + region.bbox.width &&
        y >= region.bbox.y &&
        y <= region.bbox.y + region.bbox.height
      ) {
        hoveredId = region.id;
        break;
      }
    }
    
    if (hoveredId !== hoveredRegion) {
      setHoveredRegion(hoveredId);
    }
  };

  // Zoom controls
  const handleZoom = (direction) => {
    setScale(prev => {
      const newScale = direction === 'in' 
        ? Math.min(prev + 0.25, 3) 
        : Math.max(prev - 0.25, 0.5);
      return newScale;
    });
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-4">
      {/* Zoom Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleZoom('out')}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          
          <span className="text-sm text-gray-600 dark:text-gray-400 min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          
          <button
            onClick={() => handleZoom('in')}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          
          <button
            onClick={handleReset}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ml-2"
            title="Reset view"
          >
            <RotateCw className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <div className="text-xs text-gray-500 dark:text-gray-400">
          Click regions to toggle selection
        </div>
      </div>

      {/* Canvas Container */}
      <div 
        ref={containerRef}
        className="relative overflow-auto bg-checkered rounded-xl border border-gray-200 dark:border-gray-700"
        style={{ maxHeight: '600px' }}
      >
        <div
          className="inline-block"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            transition: 'transform 0.2s ease-out'
          }}
        >
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredRegion(null)}
            className="cursor-pointer"
            style={{ display: 'block' }}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-green-500 bg-green-500/20 rounded" />
          <span className="text-gray-600 dark:text-gray-400">Selected for translation</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-red-500 bg-red-500/20 rounded" />
          <span className="text-gray-600 dark:text-gray-400">Brand/Trademark (preserved)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-gray-500 bg-gray-500/20 rounded" />
          <span className="text-gray-600 dark:text-gray-400">Not selected</span>
        </div>
      </div>

      <style jsx>{`
        .bg-checkered {
          background-image: 
            linear-gradient(45deg, #f3f4f6 25%, transparent 25%),
            linear-gradient(-45deg, #f3f4f6 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #f3f4f6 75%),
            linear-gradient(-45deg, transparent 75%, #f3f4f6 75%);
          background-size: 20px 20px;
          background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        }
        
        @media (prefers-color-scheme: dark) {
          .bg-checkered {
            background-image: 
              linear-gradient(45deg, #1f2937 25%, transparent 25%),
              linear-gradient(-45deg, #1f2937 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #1f2937 75%),
              linear-gradient(-45deg, transparent 75%, #1f2937 75%);
          }
        }
      `}</style>
    </div>
  );
};

export default ImagePreview;