/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect } from 'react';
import { useMapStore } from './store/useMapStore';
import { MapView } from './components/map/MapView';
import { CoordinateInput } from './components/ui/CoordinateInput';
import { EmployeePanel } from './components/employee/EmployeePanel';
import { LocationSearch } from './components/search/LocationSearch';
import { LocationInfo } from './components/location/LocationInfo';
import { NavigationPanel } from './components/location/NavigationPanel';
import { MapControls } from './components/controls/MapControls';

export default function App() {
  const { theme, setCenter, setZoom, setSelectedLocation } = useMapStore();

  useEffect(() => {
    // Sync theme with document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Handle initial URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lat = params.get('lat');
    const lng = params.get('lng');
    const z = params.get('zoom');

    if (lat && lng) {
      const numLat = parseFloat(lat);
      const numLng = parseFloat(lng);
      if (!isNaN(numLat) && !isNaN(numLng)) {
        setCenter([numLat, numLng]);
        setSelectedLocation({ lat: numLat, lng: numLng });
        if (z && !isNaN(parseInt(z))) {
          setZoom(parseInt(z));
        }
      }
    }
  }, [setCenter, setZoom, setSelectedLocation]);

  return (
    <div className="w-full h-screen relative bg-slate-50 overflow-hidden font-sans text-slate-900 select-none">
      <MapView />

      {/* Top Center - Search */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[1000] w-[600px] max-w-[95vw]">
        <LocationSearch />
      </div>

      {/* Left - Inputs and Trackers */}
      <div className="absolute left-6 top-24 z-[1000] w-80 hidden md:flex flex-col gap-4 max-h-[calc(100vh-140px)] overflow-y-auto hide-scrollbar pb-6">
        <CoordinateInput />
        <EmployeePanel />
      </div>

      {/* Bottom Right - Map Controls */}
      <div className="absolute bottom-32 right-6 z-[1000] flex flex-col gap-2">
        <MapControls />
      </div>

      {/* Bottom Center - Location Info */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] w-[700px] max-w-[95vw] pointer-events-none flex flex-col gap-4">
        <div className="pointer-events-auto w-full">
          <LocationInfo />
          <NavigationPanel />
        </div>
      </div>
    </div>
  );
}
