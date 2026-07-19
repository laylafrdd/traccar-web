import { useId, useEffect } from 'react';
import { map } from '../core/MapView';
import { findFonts } from '../core/mapUtil';

const MapTaskWaypoints = ({ waypoints, onWaypointClick }) => {
  const id = useId();

  const onMouseEnter = () => (map.getCanvas().style.cursor = 'pointer');
  const onMouseLeave = () => (map.getCanvas().style.cursor = '');

  useEffect(() => {
    map.addSource(id, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [],
      },
    });

    map.addLayer({
      id,
      type: 'symbol',
      source: id,
      layout: {
        'icon-image': 'background',
        'icon-size': 0,
        'text-font': findFonts(map),
        'text-size': 12,
        'text-field': ['get', 'label'],
        'text-allow-overlap': true,
        'text-anchor': 'center',
      },
      paint: {
        'text-color': ['get', 'color'],
      },
    });

    map.on('mouseenter', id, onMouseEnter);
    map.on('mouseleave', id, onMouseLeave);
    map.on('click', id, (event) => {
      event.preventDefault();
      const feature = event.features[0];
      if (feature && onWaypointClick) {
        const { index, latitude, longitude, reached } = feature.properties;
        onWaypointClick(index, { latitude, longitude, reached });
      }
    });

    return () => {
      map.off('mouseenter', id, onMouseEnter);
      map.off('mouseleave', id, onMouseLeave);
      map.off('click', id);

      if (map.getLayer(id)) map.removeLayer(id);
      if (map.getSource(id)) map.removeSource(id);
    };
  }, [id, onWaypointClick]);

  useEffect(() => {
    map.getSource(id)?.setData({
      type: 'FeatureCollection',
      features: waypoints
        .filter((w) => w.latitude != null && w.longitude != null)
        .map((waypoint, index) => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [waypoint.longitude, waypoint.latitude],
          },
          properties: {
            index,
            label: String(index + 1),
            color: waypoint.reached ? '#129661' : '#104437',
            latitude: waypoint.latitude,
            longitude: waypoint.longitude,
            reached: waypoint.reached || false,
          },
        })),
    });
  }, [id, waypoints]);

  return null;
};

export default MapTaskWaypoints;
