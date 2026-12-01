import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import StarCitizen from './pages/StarCitizen.jsx';
import './index.css';
import './starcitizen.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StarCitizen />
  </StrictMode>
);
