import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, MapPin } from 'lucide-react';
import { searchLocation, GeocodeResult } from '../../lib/api';
import { useMapStore } from '../../store/useMapStore';
import { cn } from '../../lib/utils';

export function LocationSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { setCenter, setZoom, setSelectedLocation, setLocationDetails } = useMapStore();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length > 2) {
        setIsLoading(true);
        const data = await searchLocation(query);
        setResults(data);
        setIsOpen(true);
        setIsLoading(false);
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (result: GeocodeResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    setCenter([lat, lng]);
    setZoom(15);
    setSelectedLocation({ lat, lng });
    setLocationDetails(result);
    setQuery(result.display_name.split(',')[0]);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative z-50">
      <div className="bg-white/80 backdrop-blur-md border border-white/50 shadow-xl rounded-2xl p-2 flex items-center gap-4">
        <div className="hidden sm:flex pl-4 items-center gap-2">
          <MapPin className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-slate-800 tracking-tight">TerraExplorer</span>
        </div>
        <div className="flex-1 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city, area, address..."
            className="w-full bg-slate-100/50 border-none rounded-xl py-2 px-10 text-sm focus:ring-2 focus:ring-blue-500/20 text-slate-600 font-medium outline-none transition-all placeholder-slate-400"
          />
          <div className="absolute left-3 top-2.5 text-slate-400">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </div>
        </div>
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-2xl overflow-hidden">
          <ul className="max-h-[60vh] overflow-y-auto p-2">
            {results.map((result, i) => (
              <li key={i}>
                <button
                  onClick={() => handleSelect(result)}
                  className="w-full text-left p-2 hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-3 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-800">
                      {result.display_name.split(',')[0]}
                    </p>
                    <p className="text-[10px] text-slate-400 line-clamp-1">
                      {result.display_name.split(',').slice(1).join(',')}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
