import L from 'leaflet';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { LayersControl, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { useEffect, useMemo } from 'react';
import { useIntelligence } from '../context/IntelligenceContext.jsx';
import { SOURCE_STYLES } from '../utils/sourceStyles.js';
import { MapPopup } from './MapPopup.jsx';

const markerIcon = (type) => {
  const color = SOURCE_STYLES[type]?.color || '#4ecdc4';
  return L.divIcon({
    className: 'fusion-marker',
    html: `<span style="background:${color}; box-shadow:0 0 0 5px ${color}28;"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const FitToItems = ({ items }) => {
  const map = useMap();

  useEffect(() => {
    if (!items.length) {
      return;
    }

    const bounds = L.latLngBounds(
      items.map((item) => [item.location.coordinates[1], item.location.coordinates[0]])
    );
    map.fitBounds(bounds.pad(0.25), { animate: true, maxZoom: 9 });
  }, [items, map]);

  return null;
};

export const IntelligenceMap = () => {
  const { items, setSelectedItem } = useIntelligence();

  const validItems = useMemo(
    () =>
      items.filter((item) => {
        const coordinates = item.location?.coordinates;
        return Array.isArray(coordinates) && coordinates.length === 2;
      }),
    [items]
  );

  return (
    <Paper id="map" sx={{ borderRadius: 2, overflow: 'hidden', minHeight: { xs: 560, md: 720 } }}>
      <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Geospatial Fusion Map
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {validItems.length} mapped records
          </Typography>
        </Box>
      </Box>
      <Box sx={{ height: { xs: 500, md: 660 } }}>
        <MapContainer center={[25.3, 55.3]} zoom={4} minZoom={2} maxZoom={18} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
          <LayersControl position="topright">
            <LayersControl.BaseLayer checked name="Terrain">
              <TileLayer
                attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, SRTM | Tiles: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
                url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Light">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            </LayersControl.BaseLayer>
          </LayersControl>
          <MarkerClusterGroup chunkedLoading showCoverageOnHover spiderfyOnMaxZoom>
            {validItems.map((item) => (
              <Marker
                key={`${item.type}-${item.id}`}
                position={[item.location.coordinates[1], item.location.coordinates[0]]}
                icon={markerIcon(item.type)}
                eventHandlers={{
                  mouseover: (event) => event.target.openPopup(),
                  click: () => setSelectedItem(item)
                }}
              >
                <Popup autoPan closeButton>
                  <MapPopup item={item} onInspect={() => setSelectedItem(item)} />
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
          <FitToItems items={validItems} />
        </MapContainer>
      </Box>
    </Paper>
  );
};
