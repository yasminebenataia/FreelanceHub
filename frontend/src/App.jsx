import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RoleSelection from './pages/RoleSelection';
import FreelanceRegister from './pages/FreelanceRegister';
import RegisterClient from './pages/RegisterClient';
import LoginPage from './pages/LoginPage';
import LoginSuccess from './pages/LoginSuccess';
import ClientDashboard from './pages/ClientDashboard';
import FreelanceDashboard from './pages/FreelanceDashboard';
import VerifyEmailPending from './pages/VerifyEmailPending';
import VerifyEmailPage from './pages/VerifyEmailPage';
import { AuthProvider } from './context/AuthContext';
import AdminDashboard from './pages/AdminDashboard';

import RegisterAdmin from './pages/RegisterAdmin';
import LoginAdmin from './pages/LoginAdmin';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RoleSelection />} />
          <Route path="/register/client" element={<RegisterClient />} />
          <Route path="/register/freelance" element={<FreelanceRegister />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/success" element={<LoginSuccess />} />
          <Route path="/dashboard/client" element={<ClientDashboard />} />
          <Route path="/dashboard/freelance" element={<FreelanceDashboard />} />
          <Route path="/verify-email-pending" element={<VerifyEmailPending />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/login" element={<LoginAdmin />} />


        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;  // ← Cette ligne est ESSENTIELLE !