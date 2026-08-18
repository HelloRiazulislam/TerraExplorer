// src/lib/api.ts
export interface GeocodeResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state?: string;
    country?: string;
    postcode?: string;
    road?: string;
    house_number?: string;
  };
}

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';
const HEADERS = {
  'Accept-Language': 'en-US,en;q=0.9',
};
const EMAIL_PARAM = '&email=itsrirx@gmail.com'; // Required by Nominatim Terms of Use

export async function searchLocation(query: string): Promise<GeocodeResult[]> {
  try {
    const response = await fetch(
      `${NOMINATIM_BASE_URL}/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5${EMAIL_PARAM}`,
      { headers: HEADERS }
    );
    if (!response.ok) throw new Error('Search failed');
    return await response.json();
  } catch (error) {
    console.error('Error searching location:', error);
    return [];
  }
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeocodeResult | null> {
  try {
    const response = await fetch(
      `${NOMINATIM_BASE_URL}/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1${EMAIL_PARAM}`,
      { headers: HEADERS }
    );
    if (!response.ok) throw new Error('Reverse geocode failed');
    return await response.json();
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return null;
  }
}

export async function fetchRoute(startLat: number, startLng: number, endLat: number, endLng: number) {
  try {
    // OSRM expects coordinates in lng,lat format
    const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Routing failed');
    const data = await response.json();
    
    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      // Convert from [lng, lat] to [lat, lng] for Leaflet
      const coordinates = route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]);
      return {
        distance: route.distance, // meters
        duration: route.duration, // seconds
        coordinates
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching route:', error);
    return null;
  }
}
