export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface TrackingState {
  workerLocation: Coordinates;
  customerLocation: Coordinates;
  distanceMeters: number;
  distanceKmFormatted: string;
  etaMinutes: number;
  etaFormatted: string;
  isWithinGeofence: boolean; // <= 100 meters
  progressPercentage: number; // 0 to 100%
  statusText: 'heading_to_location' | 'near_destination' | 'arrived';
}

/**
 * Calculates straight-line distance between two coordinates in meters using the Haversine formula.
 */
export function calculateDistanceMeters(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const dLon = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const lat1Rad = (coord1.latitude * Math.PI) / 180;
  const lat2Rad = (coord2.latitude * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1Rad) * Math.cos(lat2Rad);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Formats distance into human-readable string (e.g., "1.2 km" or "85 m").
 */
export function formatDistance(distanceMeters: number): string {
  if (distanceMeters >= 1000) {
    return `${(distanceMeters / 1000).toFixed(1)} km`;
  }
  return `${distanceMeters} m`;
}

/**
 * Calculates ETA in minutes based on distance and average transit speed (default 22 km/h).
 */
export function calculateETA(distanceMeters: number, averageSpeedKmH: number = 22): { minutes: number; formatted: string } {
  if (distanceMeters <= 30) {
    return { minutes: 0, formatted: 'Arriving now' };
  }
  
  const distanceKm = distanceMeters / 1000;
  const hours = distanceKm / averageSpeedKmH;
  const minutes = Math.max(1, Math.round(hours * 60));

  if (minutes < 1) {
    return { minutes: 1, formatted: '~1 min' };
  }
  return { minutes, formatted: `~${minutes} mins` };
}

/**
 * Geofence check: checks if distance is within 100 meters.
 */
export function isWithinGeofence(distanceMeters: number, maxRadiusMeters: number = 100): boolean {
  return distanceMeters <= maxRadiusMeters;
}

/**
 * Generates intermediate route coordinates between start and end.
 */
export function generateRoutePoints(start: Coordinates, end: Coordinates, steps: number = 40): Coordinates[] {
  const points: Coordinates[] = [];
  
  // Add some realistic curvature/jitter to make route look like roads
  const midLat = (start.latitude + end.latitude) / 2 + 0.0012;
  const midLng = (start.longitude + end.longitude) / 2 - 0.0015;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Quadratic Bezier curve for realistic map pathing
    const lat = (1 - t) * (1 - t) * start.latitude + 2 * (1 - t) * t * midLat + t * t * end.latitude;
    const lng = (1 - t) * (1 - t) * start.longitude + 2 * (1 - t) * t * midLng + t * t * end.longitude;

    points.push({ latitude: lat, longitude: lng });
  }

  return points;
}

/**
 * Real-time Location Simulator for dynamic live updates
 */
export class LiveLocationSimulator {
  private route: Coordinates[] = [];
  private currentStepIndex: number = 0;
  private timerId: any = null;
  private initialDistance: number = 0;
  private customerLocation: Coordinates;
  private onUpdateCallback: (state: TrackingState) => void;

  constructor(
    start: Coordinates,
    customer: Coordinates,
    onUpdate: (state: TrackingState) => void,
    totalSteps: number = 30
  ) {
    this.customerLocation = customer;
    this.route = generateRoutePoints(start, customer, totalSteps);
    this.initialDistance = calculateDistanceMeters(start, customer);
    this.onUpdateCallback = onUpdate;
  }

  public start(intervalMs: number = 1500) {
    this.stop();
    this.currentStepIndex = 0;

    // Immediately trigger initial state
    this.emitState();

    this.timerId = setInterval(() => {
      if (this.currentStepIndex < this.route.length - 1) {
        this.currentStepIndex++;
        this.emitState();
      } else {
        this.stop();
      }
    }, intervalMs);
  }

  public stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public jumpToGeofence() {
    // Jump to step where distance is under 80m for fast testing
    const geofenceIndex = Math.max(0, this.route.length - 3);
    this.currentStepIndex = geofenceIndex;
    this.emitState();
  }

  private emitState() {
    const currentLoc = this.route[this.currentStepIndex];
    const distMeters = calculateDistanceMeters(currentLoc, this.customerLocation);
    const eta = calculateETA(distMeters);
    const geofenced = isWithinGeofence(distMeters, 100);

    const progress = Math.min(
      100,
      Math.round(((this.initialDistance - distMeters) / Math.max(1, this.initialDistance)) * 100)
    );

    let statusText: TrackingState['statusText'] = 'heading_to_location';
    if (geofenced) {
      statusText = 'arrived';
    } else if (distMeters <= 500) {
      statusText = 'near_destination';
    }

    this.onUpdateCallback({
      workerLocation: currentLoc,
      customerLocation: this.customerLocation,
      distanceMeters: distMeters,
      distanceKmFormatted: formatDistance(distMeters),
      etaMinutes: eta.minutes,
      etaFormatted: eta.formatted,
      isWithinGeofence: geofenced,
      progressPercentage: Math.max(0, progress),
      statusText,
    });
  }
}
