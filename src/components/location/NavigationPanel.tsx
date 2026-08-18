import { useEffect, useState } from 'react';
import { useMapStore } from '../../store/useMapStore';
import { fetchRoute } from '../../lib/api';
import { X, Navigation, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function NavigationPanel() {
  const { destination, routeDetails, navigationMode, setDestination, setRouteDetails, setNavigationMode, userLocation, setUserLocation, setCenter, setZoom } = useMapStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let watchId: number;

    if (navigationMode && destination) {
      if ('geolocation' in navigator) {
        setLoading(true);
        setError(null);
        
        watchId = navigator.geolocation.watchPosition(
          async (position) => {
            const currentLat = position.coords.latitude;
            const currentLng = position.coords.longitude;
            setUserLocation({ lat: currentLat, lng: currentLng });
            
            try {
              const route = await fetchRoute(currentLat, currentLng, destination.lat, destination.lng);
              if (route) {
                setRouteDetails(route);
                setLoading(false);
                // Center map on user during active navigation
                setCenter([currentLat, currentLng]);
              } else {
                setError("Could not find a route.");
                setLoading(false);
              }
            } catch (err) {
              setError("Routing error.");
              setLoading(false);
            }
          },
          (err) => {
            console.error(`Geolocation error (${err.code}): ${err.message}`);
            setError(err.message || "Geolocation failed");
            setLoading(false);
          },
          { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 }
        );
      } else {
        setError("Geolocation not supported.");
      }
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [navigationMode, destination, setRouteDetails, setUserLocation]);

  const handleClose = () => {
    setNavigationMode(false);
    setDestination(null);
    setRouteDetails(null);
    setUserLocation(null);
  };

  if (!navigationMode) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-[2.5rem] p-5 md:p-6 shadow-2xl shadow-slate-200/50 text-slate-900 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 w-full"
      >
        <div className="flex gap-4 md:gap-5 items-center w-full xl:w-auto">
          <div className="h-12 w-12 bg-emerald-50 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-100">
            <Navigation className="w-6 h-6 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-800 truncate">
                Navigation Mode
              </h2>
              <button onClick={handleClose} className="md:hidden text-slate-400 hover:text-slate-600 bg-slate-50 rounded-full p-1.5 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {loading ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm mt-0.5">
                <Loader2 className="w-3 h-3 animate-spin" />
                <p>Calculating route...</p>
              </div>
            ) : error ? (
              <p className="text-red-500 text-sm mt-0.5 font-medium truncate">{error}</p>
            ) : routeDetails ? (
              <p className="text-emerald-600 text-sm font-bold mt-0.5">
                {(routeDetails.distance / 1000).toFixed(1)} km • {Math.ceil(routeDetails.duration / 60)} min
              </p>
            ) : (
              <p className="text-slate-500 text-sm mt-0.5">Waiting for location...</p>
            )}
          </div>
          <button onClick={handleClose} className="hidden md:flex text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full p-2 shrink-0 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex gap-2.5 w-full md:w-auto flex-wrap shrink-0 items-center justify-start md:justify-end mt-2 md:mt-0">
          <button 
            onClick={handleClose}
            className="bg-red-50 hover:bg-red-100 border border-red-200 px-6 py-3 rounded-[1.25rem] flex items-center justify-center gap-2.5 transition-all text-red-600 whitespace-nowrap flex-1 sm:flex-none"
          >
            <X className="w-4 h-4" />
            <span className="text-sm font-bold">End Route</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
