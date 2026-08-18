import { useState, ReactNode } from 'react';
import { useMapStore } from '../../store/useMapStore';
import { reverseGeocode } from '../../lib/api';
import { Navigation, Plus, Minus, Layers, Ruler, Maximize, Minimize, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function MapControls() {
  const { 
    zoom, setZoom, setCenter, setSelectedLocation, setLocationDetails,
    measureMode, setMeasureMode, clearMeasurePoints,
    mapStyle, setMapStyle,
    markers, clearMarkers
  } = useMapStore();
  
  const [layersOpen, setLayersOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoadingLoc, setIsLoadingLoc] = useState(false);

  const handleMyLocation = () => {
    setIsLoadingLoc(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCenter([latitude, longitude]);
          setZoom(16);
          setSelectedLocation({ lat: latitude, lng: longitude });
          const details = await reverseGeocode(latitude, longitude);
          setLocationDetails(details);
          setIsLoadingLoc(false);
        },
        (error) => {
          console.error(`Geolocation error (${error.code}): ${error.message}`);
          alert(`Could not get your location: ${error.message || 'Permission denied'}`);
          setIsLoadingLoc(false);
        },
        { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
      setIsLoadingLoc(false);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Zoom Controls */}
      <div className="flex flex-col gap-2">
        <ControlButton icon={<Plus className="w-6 h-6" />} onClick={() => setZoom(Math.min(zoom + 1, 19))} tooltip="Zoom In" />
        <ControlButton icon={<Minus className="w-6 h-6" />} onClick={() => setZoom(Math.max(zoom - 1, 3))} tooltip="Zoom Out" />
      </div>

      {/* Tools */}
      <div className="flex flex-col gap-2 relative">
        <ControlButton 
          icon={<Layers className="w-6 h-6" />} 
          onClick={() => setLayersOpen(!layersOpen)} 
          active={layersOpen}
          tooltip="Map Layers"
        />
        <AnimatePresence>
          {layersOpen && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute right-full mr-4 top-0 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/60 p-2 w-32 flex flex-col gap-1"
            >
              {(['street', 'satellite', 'terrain'] as const).map(style => (
                <button
                  key={style}
                  onClick={() => { setMapStyle(style); setLayersOpen(false); }}
                  className={cn(
                    "text-sm font-bold px-3 py-2 rounded-xl text-left capitalize transition-colors",
                    mapStyle === style 
                      ? "bg-slate-100 text-blue-600" 
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {style}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <ControlButton 
          icon={<Ruler className="w-6 h-6" />} 
          onClick={() => {
            setMeasureMode(!measureMode);
            if (measureMode) clearMeasurePoints();
          }} 
          active={measureMode}
          tooltip="Measure Distance"
        />
        {measureMode && (
          <ControlButton 
            icon={<Trash2 className="w-6 h-6 text-red-500" />} 
            onClick={clearMeasurePoints} 
            tooltip="Clear Measurement"
          />
        )}
        <ControlButton 
          icon={isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />} 
          onClick={toggleFullscreen} 
          tooltip="Fullscreen"
        />
        {markers.length > 0 && (
          <ControlButton 
            icon={<Trash2 className="w-6 h-6 text-red-500" />} 
            onClick={clearMarkers} 
            tooltip="Clear All Markers"
          />
        )}
      </div>

      {/* My Location - Primary Button */}
      <button
        onClick={handleMyLocation}
        title="My Location"
        className="w-12 h-12 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/30 flex items-center justify-center text-white mt-2 active:scale-95 transition-all"
      >
        <Navigation className={cn("w-6 h-6", isLoadingLoc && "animate-pulse")} />
      </button>
    </div>
  );
}

function ControlButton({ icon, onClick, active, tooltip }: { icon: ReactNode, onClick: () => void, active?: boolean, tooltip: string }) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      className={cn(
        "w-12 h-12 bg-white rounded-2xl shadow-lg border flex items-center justify-center active:scale-95 transition-all",
        active 
          ? "border-blue-200 text-blue-600 bg-blue-50" 
          : "border-slate-100 text-slate-600 hover:text-blue-600 hover:bg-slate-50"
      )}
    >
      {icon}
    </button>
  );
}
