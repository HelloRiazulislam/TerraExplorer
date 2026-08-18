import { create } from 'zustand';
import { LatLngTuple } from 'leaflet';
import { GeocodeResult } from '../lib/api';

export type MapStyle = 'street' | 'satellite' | 'terrain';

export interface MarkerData {
  id: string;
  lat: number;
  lng: number;
  title: string;
  address?: string;
  timestamp: number;
}

export interface Employee {
  id: string; // Internal unique ID for React keys
  employeeId: string; // The display ID from the Excel sheet
  name: string;
  department: string;
  lat: number;
  lng: number;
}

export interface RouteDetails {
  distance: number;
  duration: number;
  coordinates: LatLngTuple[];
}

export interface MapState {
  center: LatLngTuple;
  zoom: number;
  mapStyle: MapStyle;
  
  selectedLocation: { lat: number; lng: number } | null;
  locationDetails: GeocodeResult | null;
  
  destination: { lat: number; lng: number } | null;
  routeDetails: RouteDetails | null;
  navigationMode: boolean;
  userLocation: { lat: number; lng: number } | null;
  
  markers: MarkerData[];
  
  measureMode: boolean;
  measurePoints: LatLngTuple[];
  
  employees: Employee[];
  selectedEmployee: Employee | null;
  
  theme: 'light' | 'dark';
  coordFormat: 'DD' | 'DMS';

  setCenter: (center: LatLngTuple) => void;
  setZoom: (zoom: number) => void;
  setMapStyle: (style: MapStyle) => void;
  
  setSelectedLocation: (loc: { lat: number; lng: number } | null) => void;
  setLocationDetails: (details: GeocodeResult | null) => void;
  
  setDestination: (loc: { lat: number; lng: number } | null) => void;
  setRouteDetails: (route: RouteDetails | null) => void;
  setNavigationMode: (mode: boolean) => void;
  setUserLocation: (loc: { lat: number; lng: number } | null) => void;
  
  addMarker: (marker: Omit<MarkerData, 'id' | 'timestamp'>) => void;
  removeMarker: (id: string) => void;
  clearMarkers: () => void;
  
  setMeasureMode: (mode: boolean) => void;
  addMeasurePoint: (point: LatLngTuple) => void;
  clearMeasurePoints: () => void;
  
  setEmployees: (employees: Employee[]) => void;
  setSelectedEmployee: (employee: Employee | null) => void;
  
  setTheme: (theme: 'light' | 'dark') => void;
  setCoordFormat: (format: 'DD' | 'DMS') => void;
}

export const useMapStore = create<MapState>((set) => ({
  center: [23.8103, 90.4125], // Default Dhaka
  zoom: 13,
  mapStyle: 'street',
  
  selectedLocation: null,
  locationDetails: null,
  
  destination: null,
  routeDetails: null,
  navigationMode: false,
  userLocation: null,
  
  markers: [],
  
  measureMode: false,
  measurePoints: [],
  
  employees: [],
  selectedEmployee: null,
  
  theme: 'light', // Default to light, will init from system preference
  coordFormat: 'DD',

  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  setMapStyle: (mapStyle) => set({ mapStyle }),
  
  setSelectedLocation: (selectedLocation) => set({ selectedLocation }),
  setLocationDetails: (locationDetails) => set({ locationDetails }),
  
  setDestination: (destination) => set({ destination }),
  setRouteDetails: (routeDetails) => set({ routeDetails }),
  setNavigationMode: (navigationMode) => set({ navigationMode }),
  setUserLocation: (userLocation) => set({ userLocation }),
  
  addMarker: (marker) => set((state) => ({
    markers: [...state.markers, { ...marker, id: Math.random().toString(36).substr(2, 9), timestamp: Date.now() }]
  })),
  removeMarker: (id) => set((state) => ({
    markers: state.markers.filter(m => m.id !== id)
  })),
  clearMarkers: () => set({ markers: [] }),
  
  setMeasureMode: (measureMode) => set({ measureMode, measurePoints: [] }),
  addMeasurePoint: (point) => set((state) => ({ measurePoints: [...state.measurePoints, point] })),
  clearMeasurePoints: () => set({ measurePoints: [] }),
  
  setEmployees: (employees) => set({ employees }),
  setSelectedEmployee: (selectedEmployee) => set({ selectedEmployee }),
  
  setTheme: (theme) => set({ theme }),
  setCoordFormat: (coordFormat) => set({ coordFormat }),
}));
