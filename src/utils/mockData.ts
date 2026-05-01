import { AnimalType, Zone, Detection } from "../types";

export const MOCK_ZONES: Zone[] = [
  {
    id: "zone-1",
    name: "Central Park District",
    coordinates: [
      [41.015, 28.97],
      [41.02, 28.97],
      [41.02, 28.98],
      [41.015, 28.98]
    ],
    density: 12.5,
    feedingNeed: "medium",
    status: "monitored"
  },
  {
    id: "zone-2",
    name: "Old Harbor Area",
    coordinates: [
      [41.005, 28.96],
      [41.01, 28.96],
      [41.01, 28.97],
      [41.005, 28.97]
    ],
    density: 24.8,
    feedingNeed: "high",
    status: "critical"
  },
  {
    id: "zone-3",
    name: "Residential North",
    coordinates: [
      [41.018, 28.985],
      [41.025, 28.985],
      [41.025, 29.00],
      [41.018, 29.00]
    ],
    density: 4.2,
    feedingNeed: "low",
    status: "stable"
  }
];

export function generateRandomDetection(): Detection {
  const zone = MOCK_ZONES[Math.floor(Math.random() * MOCK_ZONES.length)];
  const lat = zone.coordinates[0][0] + (Math.random() - 0.5) * 0.01;
  const lng = zone.coordinates[0][1] + (Math.random() - 0.5) * 0.01;
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    animal_id: `${Math.random() > 0.5 ? 'Cat' : 'Dog'}-${Math.floor(Math.random() * 50)}`,
    type: Math.random() > 0.3 ? AnimalType.CAT : AnimalType.DOG,
    timestamp: new Date().toISOString(),
    location: { lat, lng },
    confidence: 0.85 + Math.random() * 0.14
  };
}
