import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CivicReport } from '@/types/report';
import { HotspotPoint } from '@/types/analytics';
import { createCustomMarkerIcon, getSeverityMarkerColor } from '@/utils/leafletSetup';
import { getStatusBadgeConfig, formatRelativeTime } from '@/utils/formatters';
import { Link } from 'react-router-dom';
import { ThumbsUp, ArrowRight, AlertTriangle, Layers } from 'lucide-react';

interface CityMapProps {
  center: [number, number];
  zoom?: number;
  reports?: CivicReport[];
  selectedReportId?: string;
  onSelectReport?: (report: CivicReport) => void;
  showHeatmap?: boolean;
  hotspots?: HotspotPoint[];
  className?: string;
}

// Controller component to smoothly pan map when center changes
const MapRecenter: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
};

export const CityMap: React.FC<CityMapProps> = ({
  center,
  zoom = 13,
  reports = [],
  selectedReportId,
  onSelectReport,
  showHeatmap = false,
  hotspots = [],
  className = 'h-[500px] w-full',
}) => {
  const tileServer =
    import.meta.env.VITE_MAP_TILE_SERVER || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full z-10"
      >
        <MapRecenter center={center} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url={tileServer}
        />

        {/* Heatmap Layer (if toggled) */}
        {showHeatmap &&
          hotspots.map((hs) => (
            <Circle
              key={hs.id}
              center={[hs.lat, hs.lng]}
              radius={hs.radiusMeters}
              pathOptions={{
                fillColor: hs.intensity > 0.7 ? '#ef4444' : '#f59e0b',
                fillOpacity: hs.intensity * 0.45,
                color: hs.intensity > 0.7 ? '#dc2626' : '#d97706',
                weight: 1.5,
              }}
            >
              <Popup>
                <div className="p-2 text-xs">
                  <div className="font-bold text-slate-900">{hs.locality} Hotspot</div>
                  <div className="text-slate-500 mt-0.5">Primary Issue: {hs.category}</div>
                  <div className="text-red-600 font-semibold mt-1">
                    {hs.activeReportsCount} active citizen reports in this cluster
                  </div>
                </div>
              </Popup>
            </Circle>
          ))}

        {/* Problem Markers */}
        {reports.map((report) => {
          const isSelected = report.id === selectedReportId;
          const color = getSeverityMarkerColor(report.severity);
          const icon = createCustomMarkerIcon(color, report.category.charAt(0).toUpperCase(), isSelected);
          const statusConfig = getStatusBadgeConfig(report.status);

          return (
            <Marker
              key={report.id}
              position={[report.location.lat, report.location.lng]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectReport && onSelectReport(report),
              }}
            >
              <Popup className="custom-report-popup">
                <div className="w-64 max-w-xs text-xs overflow-hidden">
                  {report.mediaUrls && report.mediaUrls[0] && (
                    <div className="h-28 w-full bg-slate-100 overflow-hidden relative">
                      <img
                        src={report.mediaUrls[0]}
                        alt={report.title}
                        className="w-full h-full object-cover"
                      />
                      <span className={`absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full font-semibold ${statusConfig.color}`}>
                        {statusConfig.label}
                      </span>
                    </div>
                  )}

                  <div className="p-3 space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        #{report.ticketNumber}
                      </span>
                      <h4 className="font-bold text-slate-900 leading-tight line-clamp-2 mt-0.5">
                        {report.title}
                      </h4>
                    </div>

                    <p className="text-slate-500 text-[11px] line-clamp-2">
                      {report.location.address}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                      <span className="flex items-center gap-1 text-slate-600 font-semibold">
                        <ThumbsUp className="w-3 h-3 text-civic-600" />
                        {report.upvotesCount} upvotes
                      </span>
                      <Link
                        to={`/reports/${report.id}`}
                        className="text-civic-600 font-semibold hover:underline flex items-center gap-0.5"
                      >
                        Details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md text-[11px] space-y-1.5 hidden sm:block">
        <span className="font-bold text-slate-800 dark:text-slate-200 block text-[10px] uppercase tracking-wider">
          Severity Legend
        </span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Critical
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Medium
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Low
          </span>
        </div>
      </div>
    </div>
  );
};
