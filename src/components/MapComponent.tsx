import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Detection, Zone } from '../types';

// Use CDN for default marker icons to avoid build issues with local pathing
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  detections: Detection[];
  zones: Zone[];
  selectedZoneId?: string;
  onDetectionClick?: (detection: Detection) => void;
}

export default function MapComponent({ detections, zones, selectedZoneId, onDetectionClick }: MapProps) {
  // Center roughly on a generic urban area coord if no detections
  const center: [number, number] = [41.0082, 28.9784]; // Istanbul as example urban context

  return (
    <div className="w-full h-full relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
      <MapContainer 
        center={center} 
        zoom={14} 
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* Render Zones */}
        {zones.map(zone => (
          <Polygon
            key={zone.id}
            positions={zone.coordinates}
            pathOptions={{
              color: zone.status === 'critical' ? '#f97316' : zone.status === 'monitored' ? '#fbbf24' : '#10b981',
              fillOpacity: selectedZoneId === zone.id ? 0.4 : 0.15,
              weight: selectedZoneId === zone.id ? 2 : 1
            }}
          >
            <Popup>
              <div className="text-slate-900 font-sans p-1">
                <h3 className="font-bold border-b border-slate-200 pb-1 mb-1 text-xs uppercase tracking-wider">{zone.name}</h3>
                <div className="text-[10px] space-y-0.5">
                  <p>Status: <span className="font-bold">{zone.status.toUpperCase()}</span></p>
                  <p>Density Index: <span className="font-mono">{zone.density.toFixed(2)}</span></p>
                  <p>Resource: <span className="font-bold">{zone.feedingNeed.toUpperCase()}</span></p>
                </div>
              </div>
            </Popup>
          </Polygon>
        ))}

        {/* Render Detections */}
        {detections.slice(-100).map(det => (
          <CircleMarker
            key={det.id}
            center={[det.location.lat, det.location.lng]}
            radius={4}
            eventHandlers={{
              click: () => onDetectionClick?.(det)
            }}
            pathOptions={{
              fillColor: det.type === 'cat' ? '#22d3ee' : '#10b981',
              fillOpacity: 0.9,
              color: '#fff',
              weight: 1
            }}
          >
            <Popup>
              <div className="text-slate-900 font-sans min-w-32">
                <p className="text-[10px] font-black uppercase mb-1 border-b pb-1">{det.type} Telemetry</p>
                <div className="text-[9px] font-mono leading-relaxed">
                  <p>REF_ID: {det.animal_id}</p>
                  <p>TIME: {new Date(det.timestamp).toLocaleTimeString()}</p>
                  <p>CONF: {(det.confidence * 100).toFixed(0)}%</p>
                </div>
                <button 
                  onClick={() => onDetectionClick?.(det)}
                  className="mt-2 w-full bg-slate-950 text-white text-[8px] font-bold py-1 px-2 rounded uppercase tracking-widest hover:bg-slate-800"
                >
                  Inspect CCTV
                </button>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      
      {/* Legend Override */}
      <div className="absolute top-4 right-4 z-[1000] bg-slate-900/90 backdrop-blur border border-slate-800 p-4 rounded-2xl flex flex-col gap-3 shadow-xl">
        <h4 className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Classification</h4>
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight">Feline Group</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight">Canine Group</span>
        </div>
      </div>
    </div>
  );
}
