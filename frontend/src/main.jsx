import React from 'react';
import ReactDOM from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import App from './App.jsx';
import { IntelligenceProvider } from './context/IntelligenceContext.jsx';
import { AppThemeProvider } from './theme/AppThemeProvider.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppThemeProvider>
      <IntelligenceProvider>
        <App />
      </IntelligenceProvider>
    </AppThemeProvider>
  </React.StrictMode>
);

