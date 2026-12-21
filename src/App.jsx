import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import PageLoader from './components/PageLoader';
import authService from './services/authService';
import {
  departmentService,
  designationService,
  bwgCategoryService,
  propertyTypeService,
  ownershipTypeService,
  unitTypeService,
  wasteTypeService,
  processingInfrastructureTypeService,
  bwgSubCategoryService,
} from './services/masterService';

const Login = lazy(() => import('./pages/Login/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword/ForgotPassword'));
const OfficerLogin = lazy(() => import('./pages/OfficerLogin/OfficerLogin'));
const OfficerForgotPassword = lazy(() => import('./pages/OfficerForgotPassword/OfficerForgotPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const UsersAgencies = lazy(() => import('./pages/UsersAgencies/UsersAgencies'));
const Reports = lazy(() => import('./pages/Reports/Reports'));
const Settings = lazy(() => import('./pages/Settings/Settings'));
const OfficerDashboard = lazy(() => import('./pages/OfficerDashboard/OfficerDashboard'));
const OnboardingPage = lazy(() => import('./pages/Onboarding/OnboardingPage'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

const RoleMasterPage = lazy(() => import('./pages/Masters/RoleMasterPage'));
const ZoneMasterPage = lazy(() => import('./pages/Masters/ZoneMasterPage'));
const AdministrativeWardMasterPage = lazy(() => import('./pages/Masters/AdministrativeWardMasterPage'));
const ElectoralWardMasterPage = lazy(() => import('./pages/Masters/ElectoralWardMasterPage'));
const BeatMasterPage = lazy(() => import('./pages/Masters/BeatMasterPage'));
const SimpleMasterPage = lazy(() => import('./pages/Masters/SimpleMasterPage'));
const OfficerMasterPage = lazy(() => import('./pages/Masters/OfficerMasterPage'));
const ElectoralWardUserMappingPage = lazy(() => import('./pages/Masters/ElectoralWardUserMappingPage'));

function getFallbackPath() {
  if (!authService.isAuthenticated()) {
    return '/login';
  }
  return authService.getRole() === 'SURVEY_OFFICER' ? '/officer/dashboard' : '/dashboard';
}

function admin(element) {
  return <ProtectedRoute role="ADMIN">{element}</ProtectedRoute>;
}

function App() {
  const fallbackPath = getFallbackPath();

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/officer/login" element={<OfficerLogin />} />
        <Route path="/officer/forgot-password" element={<OfficerForgotPassword />} />
        <Route path="/onboarding/:userId" element={<OnboardingPage />} />

        <Route path="/dashboard" element={admin(<Dashboard />)} />
        <Route path="/users-agencies" element={admin(<UsersAgencies />)} />
        <Route path="/reports" element={admin(<Reports />)} />
        <Route path="/settings" element={admin(<Settings />)} />

        {/* Role Master - read-only, matches the prototype exactly */}
        <Route path="/masters/roles" element={admin(<RoleMasterPage />)} />

        {/* Location / Jurisdiction Masters */}
        <Route path="/masters/zones" element={admin(<ZoneMasterPage />)} />
        <Route path="/masters/administrative-wards" element={admin(<AdministrativeWardMasterPage />)} />
        <Route path="/masters/electoral-wards" element={admin(<ElectoralWardMasterPage />)} />
        <Route path="/masters/beats" element={admin(<BeatMasterPage />)} />

        {/* Organizational / User Masters */}
        <Route
          path="/masters/departments"
          element={admin(
            <SimpleMasterPage title="Department Master" entityLabel="Department" service={departmentService} />,
          )}
        />
        <Route
          path="/masters/designations"
          element={admin(
            <SimpleMasterPage title="Designation Master" entityLabel="Designation" service={designationService} />,
          )}
        />
        <Route path="/masters/officers" element={admin(<OfficerMasterPage />)} />
        <Route
          path="/masters/electoral-ward-user-mapping"
          element={admin(<ElectoralWardUserMappingPage />)}
        />

        {/* BWG Classification Masters */}
        <Route
          path="/masters/bwg-categories"
          element={admin(
            <SimpleMasterPage title="BWG Category Master" entityLabel="BWG Category" service={bwgCategoryService} />,
          )}
        />
        <Route
          path="/masters/bwg-sub-categories"
          element={admin(
            <SimpleMasterPage
              title="BWG Sub-Category Master"
              entityLabel="BWG Sub-Category"
              service={bwgSubCategoryService}
              parent={{ label: 'BWG Category', service: bwgCategoryService }}
            />,
          )}
        />
        <Route
          path="/masters/property-types"
          element={admin(
            <SimpleMasterPage title="Property Type Master" entityLabel="Property Type" service={propertyTypeService} />,
          )}
        />
        <Route
          path="/masters/ownership-types"
          element={admin(
            <SimpleMasterPage
              title="Ownership Type Master"
              entityLabel="Ownership Type"
              service={ownershipTypeService}
            />,
          )}
        />
        <Route
          path="/masters/unit-types"
          element={admin(
            <SimpleMasterPage title="Unit Type Master" entityLabel="Unit Type" service={unitTypeService} />,
          )}
        />

        {/* Waste & Infrastructure Masters */}
        <Route
          path="/masters/waste-types"
          element={admin(
            <SimpleMasterPage title="Waste Type Master" entityLabel="Waste Type" service={wasteTypeService} />,
          )}
        />
        <Route
          path="/masters/processing-infrastructure-types"
          element={admin(
            <SimpleMasterPage
              title="Processing Infrastructure Type Master"
              entityLabel="Processing Infrastructure Type"
              service={processingInfrastructureTypeService}
            />,
          )}
        />

        <Route
          path="/officer/dashboard"
          element={
            <ProtectedRoute role="SURVEY_OFFICER">
              <OfficerDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to={fallbackPath} replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;
