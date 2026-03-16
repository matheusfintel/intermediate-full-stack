import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home.jsx';
import Report from '../pages/Report.jsx';

export default function AppRoutes() {
  if (!window.__routeHits) {
    window.__routeHits = 0;
  }
  window.__routeHits += 1;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Home />} />
      <Route path="/report" element={<Report />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
