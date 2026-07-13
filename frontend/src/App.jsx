import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';
import { AnneeProvider } from './context/AnneeContext.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import LoginPage from './pages/auth/LoginPage.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import EnseignantsPage from './pages/enseignants/EnseignantsPage.jsx';
import MatieresPage from './pages/matieres/MatieresPage.jsx';
import ClassesPage from './pages/classes/ClassesPage.jsx';
import CriteresPage from './pages/criteres/CriteresPage.jsx';
import AnneesPage from './pages/annees/AnneesPage.jsx';
import CampagnesPage from './pages/campagnes/CampagnesPage.jsx';
import CampagneResultatsPage from './pages/campagnes/CampagneResultatsPage.jsx';
import AnalyticsPage from './pages/analytics/AnalyticsPage.jsx';
import ManuelPage from './pages/manuel/ManuelPage.jsx';
import UtilisateursPage from './pages/utilisateurs/UtilisateursPage.jsx';
import ProfilPage from './pages/profil/ProfilPage.jsx';
import EvaluationPage from './pages/public/EvaluationPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { ROLES } from './utils/roles.js';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/evaluation/:token" element={<EvaluationPage />} />

      {/* Espace admin / responsable */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AnneeProvider>
              <AdminLayout />
            </AnneeProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="enseignants" element={<ProtectedRoute roles={[ROLES.ADMIN]}><EnseignantsPage /></ProtectedRoute>} />
        <Route path="matieres" element={<ProtectedRoute roles={[ROLES.ADMIN]}><MatieresPage /></ProtectedRoute>} />
        <Route path="classes" element={<ProtectedRoute roles={[ROLES.ADMIN]}><ClassesPage /></ProtectedRoute>} />
        <Route path="criteres" element={<ProtectedRoute roles={[ROLES.ADMIN]}><CriteresPage /></ProtectedRoute>} />
        <Route path="annees" element={<ProtectedRoute roles={[ROLES.ADMIN]}><AnneesPage /></ProtectedRoute>} />
        <Route path="campagnes" element={<CampagnesPage />} />
        <Route path="campagnes/:id/resultats" element={<CampagneResultatsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="utilisateurs" element={<ProtectedRoute roles={[ROLES.ADMIN]}><UtilisateursPage /></ProtectedRoute>} />
        <Route path="profil" element={<ProfilPage />} />
        <Route path="manuel" element={<ManuelPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
