import React from 'react';
import ReactDOM from 'react-dom/client';
import r2wc from 'react-to-webcomponent';
import Lanyard from './components/Lanyard/Lanyard.jsx';

// Ensure the Lanyard.css is imported
import './components/Lanyard/Lanyard.css';

const LanyardWebComponent = r2wc(Lanyard, React, ReactDOM, {
  props: {
    position: 'json',
    gravity: 'json',
    fov: 'number',
    transparent: 'boolean',
    frontImage: 'string',
    backImage: 'string',
    imageFit: 'string',
    lanyardImage: 'string',
    lanyardWidth: 'number'
  }
});

customElements.define('my-lanyard', LanyardWebComponent);
