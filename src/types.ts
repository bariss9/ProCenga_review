/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AnimalType {
  CAT = "cat",
  DOG = "dog",
}

export interface Detection {
  id: string;
  animal_id: string;
  type: AnimalType;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
  };
  confidence: number;
}

export interface Zone {
  id: string;
  name: string;
  coordinates: [number, number][]; // Polygon coordinates
  density: number; // calculated
  feedingNeed: "low" | "medium" | "high";
  status: "stable" | "monitored" | "critical";
}

export interface AnimalProfile {
  id: string;
  type: AnimalType;
  lastSeen: string;
  firstSeen: string;
  totalDetections: number;
  favoriteZoneId?: string;
  avgStayDuration: number; // in minutes
}

export interface Insight {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  zoneId?: string;
  priority: "info" | "warning" | "alert";
}
