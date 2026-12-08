import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { LanguageProvider } from './context/LanguageContext';
import { SeniorModeProvider } from './context/SeniorModeContext';
import { TTSProvider } from './context/TTSContext';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { HomePage } from './pages/HomePage';
import { AlertsPage } from './pages/AlertsPage';
import { CampsPage } from './pages/CampsPage';
import { HealthLibraryPage } from './pages/HealthLibraryPage';
import { SeniorCitizensPage } from './pages/SeniorCitizensPage';
import { WomensHealthPage } from './pages/WomensHealthPage';
import { HelpPage } from './pages/HelpPage';
import { ImpactPage } from './pages/ImpactPage';
import { RequestCampPage } from './pages/RequestCampPage';
import { MyRegistrationsPage } from './pages/MyRegistrationsPage';

// Auth & Role Portals
import { AuthPortalHub, LoginPage, SignupPage, ForgotPasswordPage, ProfilePage } from './pages/AuthPages';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { NGOLoginPage, NGORegisterPage, NGODashboardPage } from './pages/NGOPortal';
import { GovernmentLoginPage, GovernmentDashboardPage } from './pages/GovernmentPortal';
import { AdminLoginPage, AdminDashboardPage } from './pages/AdminPortal';

export function App() {
  return (
    <LanguageProvider>
      <SeniorModeProvider>
        <TTSProvider>
          <AuthProvider>
            <AppProvider>
              <Router>
                <div className="min-h-screen flex flex-col bg-[#F7FBFA] text-[#264653] font-sans selection:bg-teal-200 selection:text-teal-900">
                  <Navbar />
                  <main className="flex-1">
                    <Routes>
                      {/* Public Main Routes */}
                      <Route path="/" element={<HomePage />} />
                      <Route path="/alerts" element={<AlertsPage />} />
                      <Route path="/camps" element={<CampsPage />} />
                      <Route path="/health-library" element={<HealthLibraryPage />} />
                      <Route path="/senior-citizens" element={<SeniorCitizensPage />} />
                      <Route path="/womens-health" element={<WomensHealthPage />} />
                      <Route path="/help" element={<HelpPage />} />
                      <Route path="/impact" element={<ImpactPage />} />
                      <Route path="/request-health-camp" element={<RequestCampPage />} />
                      <Route path="/my-registrations" element={<MyRegistrationsPage />} />

                      {/* Portals Hub & Dashboards */}
                      <Route path="/auth-portal" element={<AuthPortalHub />} />
                      <Route path="/dashboard" element={<UserDashboardPage />} />
                      <Route path="/user/dashboard" element={<UserDashboardPage />} />

                      {/* Citizen Auth & Profile */}
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/signup" element={<SignupPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/profile" element={<ProfilePage />} />

                      {/* NGO Portal */}
                      <Route path="/ngo/login" element={<NGOLoginPage />} />
                      <Route path="/ngo/register" element={<NGORegisterPage />} />
                      <Route path="/ngo/dashboard" element={<NGODashboardPage />} />

                      {/* Government Portal */}
                      <Route path="/government/login" element={<GovernmentLoginPage />} />
                      <Route path="/government/dashboard" element={<GovernmentDashboardPage />} />

                      {/* Admin Portal */}
                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              </Router>
            </AppProvider>
          </AuthProvider>
        </TTSProvider>
      </SeniorModeProvider>
    </LanguageProvider>
  );
}

export default App;
