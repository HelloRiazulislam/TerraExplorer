import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Polyline } from 'react-leaflet';
import L, { LatLngTuple } from 'leaflet';
import { useMapStore } from '../../store/useMapStore';
import { reverseGeocode } from '../../lib/api';
import '../../lib/leaflet-setup';
import { CurrentLocationIcon, SelectedLocationIcon, MeasurePointIcon } from '../../lib/leaflet-setup';
import { calculateDistance, formatDistance } from '../../lib/utils';

// Component to handle map center and zoom sync from store
function MapController() {
  const map = useMap();
  const { center, zoom, selectedLocation } = useMapStore();

  useEffect(() => {
    map.flyTo(center, zoom, { 
      animate: true,
      duration: 1.5
    });
  }, [center, zoom, map]);

  useEffect(() => {
    if (selectedLocation) {
      map.flyTo([selectedLocation.lat, selectedLocation.lng], map.getZoom(), {
        animate: true,
        duration: 1.5
      });
    }
  }, [selectedLocation, map]);

  return null;
}

// Component to handle map click events
function MapEvents() {
  const { measureMode, addMeasurePoint, setSelectedLocation, setLocationDetails } = useMapStore();
  
  useMapEvents({
    click: async (e) => {
      // Ignore middle-mouse/scroll-wheel clicks or right clicks
      if (e.originalEvent && 'button' in e.originalEvent && e.originalEvent.button !== 0) {
        return;
      }

      const { lat, lng } = e.latlng;
      
      if (measureMode) {
        addMeasurePoint([lat, lng]);
        return;
      }
      
      setSelectedLocation({ lat, lng });
      const details = await reverseGeocode(lat, lng);
      setLocationDetails(details);
    }
  });

  return null;
}

// Measurement display
function MeasurementLayer() {
  const { measurePoints } = useMapStore();
  
  if (measurePoints.length === 0) return null;

  return (
    <>
      <Polyline positions={measurePoints} color="#10b981" weight={4} opacity={0.8} />
      {measurePoints.map((pt, idx) => (
        <Marker key={idx} position={pt} icon={MeasurePointIcon} />
      ))}
      {measurePoints.length > 1 && (
        <Marker 
          position={measurePoints[measurePoints.length - 1]} 
          icon={L.divIcon({ className: 'hidden' })}
        >
          <Popup permanent direction="top" className="measure-popup">
            {formatDistance(
              measurePoints.reduce((acc, curr, idx) => {
                if (idx === 0) return 0;
                const prev = measurePoints[idx - 1];
                return acc + calculateDistance(prev[0], prev[1], curr[0], curr[1]);
              }, 0)
            )}
          </Popup>
        </Marker>
      )}
    </>
  );
}

export function MapView() {
  const { mapStyle, selectedLocation, markers, locationDetails, employees, selectedEmployee } = useMapStore();
  
  const tileLayers = {
    street: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    terrain: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
  };

  const attributions = {
    street: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    satellite: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
    terrain: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
  };

  // Custom icon for employees
  const EmployeeIcon = L.divIcon({
    className: 'bg-transparent',
    html: `<div class="w-8 h-8 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });

  const SelectedEmployeeIcon = L.divIcon({
    className: 'bg-transparent',
    html: `<div class="w-10 h-10 bg-indigo-600 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-white animate-bounce"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });

  return (
    <div className="absolute inset-0 z-0 h-full w-full">
      <MapContainer
        center={[23.8103, 90.4125]}
        zoom={13}
        className="h-full w-full outline-none"
        zoomControl={false} // We will implement our own
      >
        <TileLayer
          url={tileLayers[mapStyle]}
          attribution={attributions[mapStyle]}
          maxZoom={19}
        />
        
        {/* CartoDB Voyager Labels overlay when in satellite mode for detailed POIs/Names */}
        {mapStyle === 'satellite' && (
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
            maxZoom={19}
            pane="markerPane" // Put labels on top of paths but below markers
          />
        )}
        
        <MapController />
        <MapEvents />
        <MeasurementLayer />

        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={SelectedLocationIcon}>
            <Popup className="custom-popup">
              <div className="text-sm">
                {locationDetails ? (
                  <>
                    <p className="font-semibold">{locationDetails.display_name.split(',')[0]}</p>
                    <p className="text-gray-600 dark:text-gray-300 text-xs mt-1">
                      {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                    </p>
                  </>
                ) : (
                  <p>{selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}</p>
                )}
              </div>
            </Popup>
          </Marker>
        )}

        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]}>
            <Popup>
              <div className="font-semibold">{m.title}</div>
              {m.address && <div className="text-xs text-gray-500">{m.address}</div>}
            </Popup>
          </Marker>
        ))}

        {/* Employee Markers */}
        {employees.map((emp) => (
          <Marker 
            key={emp.id} 
            position={[emp.lat, emp.lng]} 
            icon={selectedEmployee?.id === emp.id ? SelectedEmployeeIcon : EmployeeIcon}
          >
            <Popup className="custom-popup">
              <div className="text-sm">
                <p className="font-bold text-slate-800">{emp.name}</p>
                <div className="flex items-center gap-2 mt-0.5 mb-1.5">
                  <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded">ID: {emp.employeeId}</span>
                  <span className="text-[10px] text-slate-500">{emp.department}</span>
                </div>
                <p className="text-xs text-slate-400">
                  {emp.lat.toFixed(6)}, {emp.lng.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        <RoutingLayer />
      </MapContainer>
    </div>
  );
}

function RoutingLayer() {
  const { destination, routeDetails, userLocation } = useMapStore();
  
  return (
    <>
      {userLocation && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={CurrentLocationIcon}>
          <Popup>Your Location</Popup>
        </Marker>
      )}
      
      {destination && (
        <Marker position={[destination.lat, destination.lng]} icon={L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })}>
          <Popup>Destination</Popup>
        </Marker>
      )}

      {routeDetails && routeDetails.coordinates && (
        <Polyline 
          positions={routeDetails.coordinates} 
          color="#3b82f6" // blue-500
          weight={5} 
          opacity={0.8}
          dashArray="10, 10"
        />
      )}
    </>
  );
}
