import { useId, useEffect } from 'react';
import { map } from '../core/MapView';
import { findFonts } from '../core/mapUtil';

const MapTaskWaypoints = ({ waypoints }) => {
  const id = useId();

  useEffect(() => {
    let previousCursor = '';
    const onMouseEnter = () => {
      previousCursor = map.getCanvas().style.cursor;
      map.getCanvas().style.cursor = 'pointer';
    };
    const onMouseLeave = () => {
      map.getCanvas().style.cursor = previousCursor;
    };
    // Keeps a stop-marker click from also reaching the map's add-stop handler.
    const onClick = (event) => event.preventDefault();

    map.addSource(id, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [],
      },
    });

    map.addLayer({
      id,
      type: 'circle',
      source: id,
      paint: {
        'circle-radius': 11,
        'circle-color': ['get', 'color'],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
      },
    });

    map.addLayer({
      id: `${id}-label`,
      type: 'symbol',
      source: id,
      layout: {
        'text-font': findFonts(map),
        'text-size': 12,
        'text-field': ['get', 'label'],
        'text-allow-overlap': true,
        'text-ignore-placement': true,
        'text-anchor': 'center',
      },
      paint: {
        'text-color': '#ffffff',
      },
    });

    map.on('mouseenter', id, onMouseEnter);
    map.on('mouseleave', id, onMouseLeave);
    map.on('click', id, onClick);

    return () => {
      map.off('mouseenter', id, onMouseEnter);
      map.off('mouseleave', id, onMouseLeave);
      map.off('click', id, onClick);

      if (map.getLayer(`${id}-label`)) map.removeLayer(`${id}-label`);
      if (map.getLayer(id)) map.removeLayer(id);
      if (map.getSource(id)) map.removeSource(id);
    };
  }, [id]);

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
            label: String(index + 1),
            color: waypoint.reached ? '#129661' : '#104437',
          },
        })),
    });
  }, [id, waypoints]);

  return null;
};

export default MapTaskWaypoints;
