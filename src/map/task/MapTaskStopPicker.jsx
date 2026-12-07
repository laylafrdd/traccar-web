import { useEffect, useRef } from 'react';
import { map } from '../core/MapView';

const MapTaskStopPicker = ({ enabled, onAdd }) => {
  const onAddRef = useRef(onAdd);
  useEffect(() => {
    onAddRef.current = onAdd;
  }, [onAdd]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const handleClick = (event) => {
      if (!event.defaultPrevented) {
        onAddRef.current(event.lngLat.lat, event.lngLat.lng);
      }
    };
    map.on('click', handleClick);
    map.getCanvas().style.cursor = 'crosshair';
    return () => {
      map.off('click', handleClick);
      map.getCanvas().style.cursor = '';
    };
  }, [enabled]);

  return null;
};

export default MapTaskStopPicker;
