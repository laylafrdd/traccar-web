import { useEffect, useRef } from 'react';
import { useTheme } from '@mui/material';
import { map } from './core/MapView';

const SVG_NS = 'http://www.w3.org/2000/svg';
// Material "fullscreen" (enter) and "fullscreen_exit" (shrink) icon paths.
const ENTER_PATH = 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z';
const EXIT_PATH = 'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z';

// Custom maplibre control that toggles the app's fullscreen state (not the
// browser-native fullscreen). Renders an inline Material icon so it matches the
// crisp look of the rest of the UI rather than maplibre's default glyph.
class FullscreenControl {
  constructor(onToggle) {
    this.onToggle = onToggle;
    this.fullscreen = false;
  }

  getDefaultPosition() {
    return 'top-right';
  }

  onAdd() {
    this.container = document.createElement('div');
    this.container.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.style.display = 'flex';
    this.button.style.alignItems = 'center';
    this.button.style.justifyContent = 'center';
    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 24 24');
    this.svg.setAttribute('width', '20');
    this.svg.setAttribute('height', '20');
    this.svg.setAttribute('aria-hidden', 'true');
    this.path = document.createElementNS(SVG_NS, 'path');
    this.path.setAttribute('fill', '#333');
    this.svg.appendChild(this.path);
    this.button.appendChild(this.svg);
    this.handler = () => this.onToggle();
    this.button.addEventListener('click', this.handler);
    this.container.appendChild(this.button);
    this.setFullscreen(this.fullscreen);
    return this.container;
  }

  setFullscreen(fullscreen) {
    this.fullscreen = fullscreen;
    if (!this.button) {
      return;
    }
    this.path.setAttribute('d', fullscreen ? EXIT_PATH : ENTER_PATH);
    const title = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';
    this.button.title = title;
    this.button.setAttribute('aria-label', title);
  }

  onRemove() {
    if (this.button) {
      this.button.removeEventListener('click', this.handler);
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = undefined;
    this.button = undefined;
  }
}

const MapFullscreen = ({ fullscreen, onToggle }) => {
  const theme = useTheme();
  const controlRef = useRef(null);
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  useEffect(() => {
    const control = new FullscreenControl(() => onToggleRef.current());
    controlRef.current = control;
    map.addControl(control, theme.direction === 'rtl' ? 'top-left' : 'top-right');
    return () => {
      controlRef.current = null;
      map.removeControl(control);
    };
  }, [theme.direction]);

  useEffect(() => {
    if (controlRef.current) {
      controlRef.current.setFullscreen(fullscreen);
    }
  }, [fullscreen]);

  return null;
};

export default MapFullscreen;
