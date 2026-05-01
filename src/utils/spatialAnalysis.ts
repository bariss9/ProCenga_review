import { Detection, Zone } from "../types";

/**
 * Basic clustering to identify "hotspots"
 */
export function identifyHotspots(detections: Detection[]): { lat: number, lng: number, count: number }[] {
  const clusters: { lat: number, lng: number, count: number }[] = [];
  const radius = 0.002; // Roughly 200m

  detections.forEach(det => {
    let found = false;
    for (const cluster of clusters) {
      const dist = Math.sqrt(
        Math.pow(det.location.lat - cluster.lat, 2) + 
        Math.pow(det.location.lng - cluster.lng, 2)
      );
      if (dist < radius) {
        cluster.count++;
        // Maintain weighted center
        cluster.lat = (cluster.lat * (cluster.count - 1) + det.location.lat) / cluster.count;
        cluster.lng = (cluster.lng * (cluster.count - 1) + det.location.lng) / cluster.count;
        found = true;
        break;
      }
    }
    if (!found) {
      clusters.push({ ...det.location, count: 1 });
    }
  });

  return clusters.filter(c => c.count > 5).sort((a, b) => b.count - a.count);
}
