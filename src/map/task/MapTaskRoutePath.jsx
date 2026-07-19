import { useId, useEffect } from 'react';
import { map } from '../core/MapView';

const MapTaskRoutePath = ({ waypoints, color = '#0F4F48' }) => {
  const id = useId();

  useEffect(() => {
    map.addSource(id, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [],
      },
    });

    map.addLayer({
      source: id,
      id: `${id}-line`,
      type: 'line',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': color,
        'line-width': 3,
        'line-opacity': 0.8,
      },
    });

    return () => {
      if (map.getLayer(`${id}-line`)) {
        map.removeLayer(`${id}-line`);
      }
      if (map.getSource(id)) {
        map.removeSource(id);
      }
    };
  }, [id, color]);

  useEffect(() => {
    if (!waypoints || waypoints.length < 2) {
      map.getSource(id)?.setData({
        type: 'FeatureCollection',
        features: [],
      });
      return;
    }

    const features = [];
    for (let i = 0; i < waypoints.length - 1; i += 1) {
      if (
        waypoints[i].latitude != null &&
        waypoints[i].longitude != null &&
        waypoints[i + 1].latitude != null &&
        waypoints[i + 1].longitude != null
      ) {
        const isReached = waypoints[i].reached || waypoints[i + 1].reached;
        features.push({
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: [
              [waypoints[i].longitude, waypoints[i].latitude],
              [waypoints[i + 1].longitude, waypoints[i + 1].latitude],
            ],
          },
          properties: {
            color: isReached ? '#129661' : color,
          },
        });
      }
    }

    map.getSource(id)?.setData({
      type: 'FeatureCollection',
      features,
    });
  }, [id, waypoints, color]);

  return null;
};

export default MapTaskRoutePath;
