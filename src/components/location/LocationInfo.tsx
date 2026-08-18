import { useState } from 'react';
import { useMapStore } from '../../store/useMapStore';
import { formatDD, formatDMS } from '../../lib/utils';
import { MapPin, Copy, Check, Navigation, X, Share2, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function LocationInfo() {
  const { selectedLocation, locationDetails, setSelectedLocation, coordFormat, setCoordFormat, addMarker, zoom } = useMapStore();
  const [copiedType, setCopiedType] = useState<string | null>(null);

  if (!selectedLocation) return null;

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const shareLocation = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('lat', selectedLocation.lat.toString());
    url.searchParams.set('lng', selectedLocation.lng.toString());
    url.searchParams.set('zoom', zoom.toString());

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Shared Location',
          url: url.toString()
        });
      } catch (err) {
        handleCopy(url.toString(), 'share');
      }
    } else {
      handleCopy(url.toString(), 'share');
    }
  };

  const latStr = coordFormat === 'DD' ? selectedLocation.lat.toFixed(6) : formatDMS(selectedLocation.lat, true);
  const lngStr = coordFormat === 'DD' ? selectedLocation.lng.toFixed(6) : formatDMS(selectedLocation.lng, false);

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-[2.5rem] p-5 md:p-6 shadow-2xl shadow-slate-200/50 text-slate-900 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 w-full"
      >
        <div className="flex gap-4 md:gap-5 items-center w-full xl:w-auto">
          <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100">
            <MapPin className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-800 truncate">
                {locationDetails ? locationDetails.display_name.split(',')[0] : 'Selected Location'}
              </h2>
              <button onClick={() => setSelectedLocation(null)} className="md:hidden text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full p-1.5 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-500 text-xs md:text-sm font-medium truncate mt-0.5">
              {latStr}, {lngStr} • <button onClick={() => setCoordFormat(coordFormat === 'DD' ? 'DMS' : 'DD')} className="hover:text-blue-600 underline decoration-slate-300 underline-offset-2 transition-colors">{coordFormat} Format</button>
            </p>
            {locationDetails && (
               <p className="text-slate-400 text-[11px] truncate mt-1 max-w-[400px]">
                 {locationDetails.display_name}
               </p>
            )}
          </div>
          <button onClick={() => setSelectedLocation(null)} className="hidden md:flex text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full p-2 shrink-0 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex gap-2.5 w-full md:w-auto flex-wrap shrink-0 items-center justify-start md:justify-end mt-2 md:mt-0">
          <button 
            onClick={shareLocation}
            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 px-5 py-3 rounded-[1.25rem] flex items-center justify-center gap-2.5 transition-all text-slate-700 whitespace-nowrap flex-1 sm:flex-none"
          >
            {copiedType === 'share' ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
            <span className="text-sm font-bold">Share</span>
          </button>
          
          <button 
            onClick={() => handleCopy(`${selectedLocation.lat},${selectedLocation.lng}`, 'both')}
            className="bg-blue-600 hover:bg-blue-700 px-5 md:px-6 py-3 rounded-[1.25rem] flex items-center justify-center gap-2.5 transition-all shadow-xl shadow-blue-600/20 text-white whitespace-nowrap flex-1 sm:flex-none"
          >
            {copiedType === 'both' ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
            <span className="text-sm font-bold">Copy Coord</span>
          </button>

          <button 
            onClick={() => {
              addMarker({
                lat: selectedLocation.lat,
                lng: selectedLocation.lng,
                title: locationDetails?.display_name.split(',')[0] || 'Saved Location',
                address: locationDetails?.display_name
              });
            }}
            className="bg-slate-800 hover:bg-slate-900 px-5 py-3 rounded-[1.25rem] flex items-center justify-center gap-2.5 transition-all text-white shadow-xl shadow-slate-800/10 whitespace-nowrap flex-1 sm:flex-none"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold">Save</span>
          </button>

          <button 
            onClick={() => {
              const { setDestination, setNavigationMode, setSelectedLocation } = useMapStore.getState();
              setDestination(selectedLocation);
              setNavigationMode(true);
              setSelectedLocation(null);
            }}
            className="bg-emerald-500 hover:bg-emerald-600 px-5 py-3 rounded-[1.25rem] flex items-center justify-center gap-2.5 transition-all shadow-xl shadow-emerald-500/20 text-white whitespace-nowrap flex-1 sm:flex-none"
          >
            <Navigation className="w-4 h-4 text-white" />
            <span className="text-sm font-bold">Directions</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
