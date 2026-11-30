export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/**
 * Calculates great-circle distance between two coordinates in meters using the Haversine formula.
 * Equivalent to PostGIS ST_DistanceSphere(ST_MakePoint(lon1, lat1), ST_MakePoint(lon2, lat2)).
 */
export function calculateDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth's mean radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Validates if coordinates fall within a city's administrative boundary box.
 */
export function isCoordinateWithinBoundary(
  lat: number,
  lng: number,
  boundary: BoundingBox
): boolean {
  return (
    lat >= boundary.minLat &&
    lat <= boundary.maxLat &&
    lng >= boundary.minLng &&
    lng <= boundary.maxLng
  );
}
