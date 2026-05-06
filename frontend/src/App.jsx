import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RoleSelection from './pages/RoleSelection';   // ← ajoute
import FreelanceRegister from './pages/FreelanceRegister';
import RegisterClient from './pages/RegisterClient';
import LoginPage    from './pages/LoginPage';
import LoginSuccess from './pages/LoginSuccess';
import ClientDashboard from './pages/ClientDashboard';
import FreelanceDashboard from './pages/FreelanceDashboard';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RoleSelection />} />
        <Route path="/register/client"   element={<RegisterClient />} />
        <Route path="/register/freelance" element={<FreelanceRegister />} />
        <Route path="/login"          element={<LoginPage />} />
        <Route path="/login/success"  element={<LoginSuccess />} />
        <Route path="/dashboard/client"      element={<ClientDashboard />} />
        <Route path="/dashboard/freelance" element={<FreelanceDashboard />} />  {/* ← ajoute */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;   // ← cette ligne manquait