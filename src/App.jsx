// frontend/src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from "./ScrollToTop.jsx";
import Navigation from "./components/Navigation.jsx";
import ServiceScreen from "./ServiceScreen.jsx";
import HomeScreen from "./HomeScreen.jsx";
import Footer from "./components/Footer.jsx";
import DataModernization from './components/home-screen-design/DataModernization';
import CloudMigration from './components/home-screen-design/CloudMigration';
import AppModernization from './components/home-screen-design/AppModernization';
import ProfessionalServices from './components/home-screen-design/ProfessionalServices';
import CareerScreen  from "./CareerScreen.jsx";
import AboutUs from "./components/about-us-screen-design/AboutUs.jsx"
import ContactUsScreen from "./ContactUsScreen.jsx";
import HRPortalScreen from './components/hr-portal-design/HRPortalScreen.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import HRDashboard from './components/hr-portal-design/HRDashboard.jsx';
import QrCode from './QRCode.jsx';
import QRcode_request from "./QRcode_request.jsx";
import JobListings from "./components/hr-portal-design/JobListings.jsx";
import AddNewJob from "./components/hr-portal-design/AddNewJob.jsx";
import Applicants from "./components/hr-portal-design/Applicants.jsx";
import ProfileSettings from "./components/hr-portal-design/ProfileSettings.jsx";
import { JobProvider } from './components/hr-portal-design/JobContext';

function App() {
  const theme = "dark";
  const themeClass = "dark";

  return (
      <JobProvider>
        <BrowserRouter>
            <ScrollToTop />
          <div className={`${themeClass} min-h-dvh`}>
          <Navigation theme={theme} />

          <Routes>
            <Route path="/" element={<HomeScreen theme={theme} />} />
            <Route path="/services" element={<ServiceScreen theme={theme} />} />
            <Route path="/services/data-modernization" element={<DataModernization />} />
            <Route path="/services/cloud-migration" element={<CloudMigration />} />
            <Route path="/services/app-modernization" element={<AppModernization />} />
            <Route path="/services/professional-services" element={<ProfessionalServices />} />
            <Route path="/careers" element={<CareerScreen theme={theme} />} />
            <Route path="/about" element={<AboutUs theme={theme} />} />
            <Route path="/contact" element={<ContactUsScreen />} />
            <Route path="*" element={<HomeScreen theme={theme} />} />
            <Route path="/hr-login" element={<HRPortalScreen />} />
            <Route path="/qr-request" element={<QRcode_request  />} />
            <Route
              path="/qr-code"
              element={
                <ProtectedRoute>
                  <QrCode />
                </ProtectedRoute>
              }
            />
            <Route
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <HRDashboard />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/job-listings"
            element={
              <ProtectedRoute>
                <JobListings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-new-job"
            element={
              <ProtectedRoute>
                <AddNewJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applicants"
            element={
              <ProtectedRoute>
                <Applicants />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile_setting"
            element={
              <ProtectedRoute>
                <ProfileSettings />
              </ProtectedRoute>
            }
          />
          </Routes>

          <Footer theme={theme} />
        </div>
      </BrowserRouter>
    </JobProvider>
  );
}

export default App;
