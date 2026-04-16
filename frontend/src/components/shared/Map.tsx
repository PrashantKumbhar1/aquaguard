import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
  center: [number, number];
  zoom?: number;
  markers?: Array<{
    id: string;
    position: [number, number];
    severity: string;
    address: string;
    status: string;
    onClick?: () => void;
  }>;
  clusters?: Array<{
    id: string;
    position: [number, number];
    count: number;
    onClick?: () => void;
  }>;
  onMapClick?: (lat: number, lng: number) => void;
  height?: string;
  className?: string;
}

export const Map: React.FC<MapProps> = ({
  center,
  zoom = 13,
  markers = [],
  clusters = [],
  onMapClick,
  height = '500px',
  className = ''
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    
    // Check if map is already initialized to avoid re-mounting errors in React strict mode
    if (mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView(center, zoom);
    
    // Base Satellite Layer
    const satelliteTiles = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    L.tileLayer(satelliteTiles, {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19
    }).addTo(map);

    // Overlay Label Layer (High Contrast)
    const labelTiles = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png';
    L.tileLayer(labelTiles, {
      attribution: '&copy; CartoDB',
      maxZoom: 19,
      pane: 'markerPane' // Render labels above satellite but below markers
    }).addTo(map);

    // Keep map instance 
    mapRef.current = map;

    markersLayerRef.current = L.layerGroup().addTo(map);

    if (onMapClick) {
      map.on('click', (e) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
      });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && center[0] && center[1]) {
      mapRef.current.setView(center, zoom);
    }
  }, [center, zoom]);

  const getSeverityColor = (severity: string) => {
    const colors: any = { MINOR: '#10b981', MODERATE: '#f59e0b', SEVERE: '#ef4444', CRITICAL: '#991b1b' };
    return colors[severity] || '#6b7280';
  };

  const getStatusColor = (status: string) => {
    const colors: any = { REPORTED: '#3b82f6', VERIFIED: '#8b5cf6', IN_PROGRESS: '#f59e0b', RESOLVED: '#10b981', REJECTED: '#ef4444' };
    return colors[status] || '#6b7280';
  };

  useEffect(() => {
    if (!markersLayerRef.current) return;
    
    markersLayerRef.current.clearLayers();

    markers.forEach(marker => {
      const color = getSeverityColor(marker.severity);
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            background: ${color};
            width: 24px;
            height: 24px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 2px solid white;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24]
      });

      const leafletMarker = L.marker(marker.position, { icon })
        .bindPopup(`
          <div style="min-width: 200px; font-family: 'Inter', sans-serif;">
            <div style="font-weight: 800; color: ${color}; margin-bottom: 4px; font-size: 14px;">
              ${marker.severity} LEAK
            </div>
            <div style="font-size: 13px; margin-bottom: 8px; color: #4b5563;">
              📌 ${marker.address}
            </div>
            <div style="font-size: 11px;">
              <span style="background: ${getStatusColor(marker.status)}; color: white; padding: 2px 6px; border-radius: 4px; font-weight: 600;">
                ${marker.status}
              </span>
            </div>
            ${marker.onClick ? `<button onclick="document.dispatchEvent(new CustomEvent('map-marker-click', {detail: '${marker.id}'}))" style="margin-top: 10px; width: 100%; background: #f3f4f6; border: none; padding: 6px; border-radius: 4px; cursor: pointer; color: #3b82f6; font-weight: 600;">View Details</button>` : ''}
          </div>
        `);

      if (marker.onClick) {
        leafletMarker.on('click', marker.onClick);
      }

      leafletMarker.addTo(markersLayerRef.current!);
    });

    clusters.forEach(cluster => {
      // 1. Cluster Circle (Radius visualization)
      const radius = (cluster as any).radius || 500;
      L.circle(cluster.position, {
        radius,
        color: '#0091ea',
        fillColor: '#00b0ff',
        fillOpacity: 0.1,
        weight: 1,
        dashArray: '5, 10'
      }).addTo(markersLayerRef.current!);

      // 2. Cluster Marker (Icon)
      const icon = L.divIcon({
        className: 'custom-cluster',
        html: `
          <div style="
            background: linear-gradient(135deg, #001e3c 0%, #006db3 100%);
            width: 44px;
            height: 44px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 4px 20px rgba(0,145,234,0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            color: white;
            font-size: 16px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">
            ${cluster.count}
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });

      const clusterMarker = L.marker(cluster.position, { icon })
        .bindPopup(`
          <div style="text-align: center; padding: 12px; font-family: 'Inter', sans-serif;">
            <div style="font-[900]; font-size: 16px; color: #007bb2; margin-bottom: 4px;">HOT ZONE DETECTED</div>
            <div style="font-weight: 700; font-size: 14px; color: #4b5563;">${cluster.count} Active Leaks in Quadrant</div>
            <div style="font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-top: 8px;">Radius: ${radius}m Coverage</div>
          </div>
        `);

      if (cluster.onClick) {
        clusterMarker.on('click', cluster.onClick);
      }

      clusterMarker.addTo(markersLayerRef.current!);
    });
  }, [markers, clusters]);

  return (
    <div className={`relative rounded-xl overflow-hidden shadow-inner ${className}`}>
      <div
        ref={mapContainerRef}
        style={{ height, width: '100%', zIndex: 1 }}
      />
    </div>
  );
};
