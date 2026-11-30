import L from 'leaflet';

/**
 * Creates custom colored map pin icons using SVG for Leaflet markers.
 */
export function createCustomMarkerIcon(
  color: string = '#02589f',
  iconSymbol: string = '•',
  isSelected: boolean = false
): L.DivIcon {
  const size = isSelected ? 38 : 30;
  const pulseHtml = isSelected
    ? `<div class="absolute -inset-1 rounded-full bg-blue-500/30 animate-ping"></div>`
    : '';

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div class="relative flex items-center justify-center cursor-pointer transition-transform hover:scale-110" style="width: ${size}px; height: ${size}px;">
        ${pulseHtml}
        <svg viewBox="0 0 24 32" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg" class="drop-shadow-md">
          <path d="M12 0C5.372 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20c0-6.627-5.373-12-12-12z" fill="${color}"/>
          <circle cx="12" cy="11" r="5" fill="white"/>
        </svg>
        <span class="absolute top-1.5 text-[10px] font-bold text-slate-800 leading-none select-none">${iconSymbol}</span>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
  });
}

export function getSeverityMarkerColor(severity: string): string {
  switch (severity.toLowerCase()) {
    case 'critical':
      return '#dc2626'; // Red
    case 'high':
      return '#ea580c'; // Orange
    case 'medium':
      return '#d97706'; // Amber
    case 'low':
      return '#64748b'; // Slate
    default:
      return '#02589f'; // Civic blue
  }
}
