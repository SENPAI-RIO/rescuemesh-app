import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import NetworkPage from './pages/NetworkPage';
import SOSPage from './pages/SOSPage';
import MySOSPage from './pages/MySOSPage';
import ProfilePage from './pages/ProfilePage';
import ResponderDashboard from './pages/ResponderDashboard';

// Legacy pages kept for reference/migration
import IncidentsPage from './pages/IncidentsPage';
import MessagesPage from './pages/MessagesPage';
import ResponderMessagesPage from './pages/ResponderMessagesPage';
import SettingsPage from './pages/SettingsPage';
import StatusPage from './pages/StatusPage';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="w-full h-full page-transition">
      <Routes location={location}>
        {/* Splash & Role Select */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Citizen Experience */}
        <Route path="/citizen/home" element={<HomePage />} />
        <Route path="/citizen/network" element={<NetworkPage />} />
        <Route path="/citizen/my-sos" element={<MySOSPage />} />
        <Route path="/citizen/profile" element={<ProfilePage />} />
        <Route path="/citizen/sos" element={<SOSPage />} />
        <Route path="/citizen/messages" element={<MessagesPage />} />

        {/* Responder Experience (Stubs for Phase 1) */}
        <Route path="/responder/dashboard" element={<ResponderDashboard />} />
        <Route path="/responder/messages" element={<ResponderMessagesPage />} />
        <Route path="/responder/incidents" element={<IncidentsPage />} />

        {/* Legacy / Catch-all mapping */}
        <Route path="/home" element={<HomePage />} />
        <Route path="/sos" element={<SOSPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/status" element={<StatusPage />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <div className="w-full h-full sm:max-w-md sm:mx-auto sm:border-x sm:border-primary-dark/20 sm:shadow-2xl bg-primary-light text-primary-dark relative">
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </div>
  );
}
