import { useState } from 'react';
import { useMapStore } from '../../store/useMapStore';
import { reverseGeocode } from '../../lib/api';
import { Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function CoordinateInput() {
  const { setCenter, setZoom, setSelectedLocation, setLocationDetails } = useMapStore();
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);

  const handleShowLocation = async () => {
    setError('');
    const numLat = parseFloat(lat);
    const numLng = parseFloat(lng);

    if (isNaN(numLat) || numLat < -90 || numLat > 90) {
      setError('Invalid Latitude (-90 to 90)');
      return;
    }
    if (isNaN(numLng) || numLng < -180 || numLng > 180) {
      setError('Invalid Longitude (-180 to 180)');
      return;
    }

    setIsLoading(true);
    setCenter([numLat, numLng]);
    setZoom(15);
    setSelectedLocation({ lat: numLat, lng: numLng });

    const details = await reverseGeocode(numLat, numLng);
    setLocationDetails(details);
    setIsLoading(false);
  };

  return (
    <div className="bg-white/90 backdrop-blur-lg border border-slate-200/60 rounded-3xl shadow-2xl pointer-events-auto overflow-hidden">
      <div 
        className="px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Coordinates Finder</h3>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          {isMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {!isMinimized && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5">
              <div className="space-y-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-500 ml-1">Latitude</label>
                  <input
                    type="text"
                    placeholder="e.g. 23.8103"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:border-blue-400 outline-none transition-all text-slate-800 placeholder-slate-400 w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-500 ml-1">Longitude</label>
                  <input
                    type="text"
                    placeholder="e.g. 90.4125"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:border-blue-400 outline-none transition-all text-slate-800 placeholder-slate-400 w-full"
                  />
                </div>
              </div>
              <button
                onClick={handleShowLocation}
                disabled={isLoading || !lat || !lng}
                className="w-full mt-4 bg-slate-900 disabled:bg-slate-700 text-white py-3 rounded-2xl text-sm font-bold shadow-lg active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Update Map View
              </button>
              {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-3">{error}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
