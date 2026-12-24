import React from 'react';
import ReactDOM from 'react-dom/client';
import r2wc from 'react-to-webcomponent';
import Lanyard from './components/Lanyard/Lanyard.jsx';

import './components/Lanyard/Lanyard.css';

const LanyardWebComponent = r2wc(Lanyard, React, ReactDOM, {
  props: {
    frontImage: 'string',
    backImage: 'string',
    imageFit: 'string',
    cardColor: 'string',
    orientation: 'string',
    finish: 'string',
    cornerRadius: 'number',
    size: 'number',
    anchor: 'string',
    strapLength: 'number',
    strapImage: 'string',
    strapColor: 'string',
    strapWidth: 'number',
    metal: 'string',
    gravity: 'number',
    damping: 'number',
    elasticity: 'number',
    breeze: 'number',
    interactive: 'boolean',
    intro: 'boolean',
    label: 'string'
  }
});

customElements.define('my-lanyard', LanyardWebComponent);
