import { BRANCHES } from '../data/branches';

// Goa Main Shop
export const GOA_SHOP_COORDS = {
  lat: 15.2832,
  lng: 73.9862,
  maxRadiusKm: 20,
  address: BRANCHES.goa.address,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=15.2832,73.9862'
};

const GOA_KNOWN_LOCATIONS = [
  { keys: ['margao', 'madgaon', 'borda', 'fatorda', '403601', '403602'], lat: 15.2832, lng: 73.9862 },
  { keys: ['colva', 'fatona', '403708'], lat: 15.2798, lng: 73.9219 },
  { keys: ['benaulim', '403716'], lat: 15.2557, lng: 73.9347 },
  { keys: ['navelim', '403707'], lat: 15.2608, lng: 73.9721 },
  { keys: ['varca', 'cavelossim', '403721'], lat: 15.2225, lng: 73.9355 },
  { keys: ['verna', 'nagoa', '403722'], lat: 15.3578, lng: 73.9383 },
  { keys: ['ponda', '403401'], lat: 15.4027, lng: 74.0078 },
  { keys: ['vasco', 'dabolim', '403802', '403801'], lat: 15.3982, lng: 73.8113 },
  { keys: ['panaji', 'panjim', 'miramar', 'dona paula', '403001', '403004'], lat: 15.4909, lng: 73.8278 },
  { keys: ['porvorim', '403521'], lat: 15.5316, lng: 73.8286 },
  { keys: ['calangute', 'baga', 'candolim', '403516', '403515'], lat: 15.5439, lng: 73.7553 },
  { keys: ['mapusa', '403507'], lat: 15.5915, lng: 73.8090 },
  { keys: ['anjuna', 'vagator', '403509'], lat: 15.5736, lng: 73.7407 },
  { keys: ['canacona', 'palolem', '403702'], lat: 15.0175, lng: 74.0457 }
];

/**
 * Haversine distance in kilometers between two lat/lng points.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Check Goa 20 km delivery radius using instant known Goa area/pincode match,
 * falling back to OpenStreetMap Nominatim for any other address.
 */
export async function checkGoaDeliveryDistance({ addressLine, city, pincode }) {
  const raw = [addressLine, city, pincode].filter((p) => p && p.trim()).join(' ');
  if (!raw.trim()) {
    return { status: 'error', message: 'Please enter your delivery address in Goa first.' };
  }

  const lower = raw.toLowerCase();
  for (const loc of GOA_KNOWN_LOCATIONS) {
    if (loc.keys.some((k) => lower.includes(k))) {
      const distanceKm = haversineKm(GOA_SHOP_COORDS.lat, GOA_SHOP_COORDS.lng, loc.lat, loc.lng);
      const isWithin20Km = distanceKm <= GOA_SHOP_COORDS.maxRadiusKm;
      return { status: isWithin20Km ? 'within' : 'outside', distanceKm, isWithin20Km };
    }
  }

  try {
    const query = `${raw}, Goa, India`;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('Geocoding unavailable');
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return {
        status: 'error',
        message: 'Could not locate this address. Please include a Goa area/city name (e.g. Margao, Colva, Panaji).'
      };
    }

    const lat = parseFloat(data[0].lat);
    const lng = parseFloat(data[0].lon);
    const distanceKm = haversineKm(GOA_SHOP_COORDS.lat, GOA_SHOP_COORDS.lng, lat, lng);
    const isWithin20Km = distanceKm <= GOA_SHOP_COORDS.maxRadiusKm;

    return {
      status: isWithin20Km ? 'within' : 'outside',
      distanceKm,
      isWithin20Km,
      resolvedName: data[0].display_name
    };
  } catch {
    return {
      status: 'error',
      message: 'Unable to check distance right now. Please verify your internet connection.'
    };
  }
}
