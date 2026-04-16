import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Home as HomeIcon, Trophy, Plus, User } from 'lucide-react';
import { useAuthStore } from './stores/authStore';
import { Login } from './pages/Login';
import { ReportLeak } from './pages/citizen/ReportLeak';
import { CitizenDashboard } from './pages/citizen/Dashboard';
import { AuthorityDashboard } from './pages/authority/Dashboard';
import { Leaderboard } from './pages/citizen/Leaderboard';
import { LeakDetail } from './pages/citizen/LeakDetail';
import { Profile } from './pages/citizen/Profile';
import { Leakage } from './pages/citizen/Leakage';
import { Home } from './pages/Home';
import { Droplet } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  
  return <>{children}</>;
};

const Navbar: React.FC = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/citizen/dashboard', icon: HomeIcon, label: 'Home' },
    { path: '/citizen/leakage', icon: Droplet, label: 'Board' },
    { path: '/citizen/report', icon: Plus, label: 'Report', highlight: true },
    { path: '/citizen/leaderboard', icon: Trophy, label: 'Leaders' },
    { path: '/citizen/profile', icon: User, label: 'Profile' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200 z-50 md:hidden">
      <div className="flex justify-around items-center h-16 px-2 max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          if (item.highlight) {
            return (
              <Link key={item.path} to={item.path} className="flex items-center justify-center w-14 h-14 -mt-6 bg-gradient-to-r from-primary-500 to-blue-600 text-white rounded-full shadow-lg shadow-primary-500/30 hover:shadow-xl hover:scale-105 transition-all active:scale-95">
                <Icon size={28} />
              </Link>
            );
          }
          
          return (
            <Link key={item.path} to={item.path} className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${isActive ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <Icon size={22} className={isActive ? 'mb-1' : 'mb-1 opacity-70'} />
              <span className={`text-[10px] font-semibold ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
              {isActive && <div className="w-1 h-1 bg-primary-500 rounded-full mt-0.5"></div>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

/* Desktop Sidebar for larger screens */
const DesktopSidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();

  const navItems = [
    { path: '/citizen/dashboard', icon: HomeIcon, label: 'Dashboard' },
    { path: '/citizen/leakage', icon: Droplet, label: 'Leakage Board' },
    { path: '/citizen/report', icon: Plus, label: 'Report Leak' },
    { path: '/citizen/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { path: '/citizen/profile', icon: User, label: 'Profile' }
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 shadow-sm fixed top-0 left-0 bottom-0 z-40">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className="text-3xl">💧</span>
          <div>
            <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-blue-800">AquaGuard</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Smart Water Platform</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                isActive
                  ? 'bg-primary-50 text-primary-700 shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
            {user?.name?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-800 truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 font-medium">{user?.points} points</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const isLoggedIn = isAuthenticated && user;
  const isCitizen = isLoggedIn && user?.role === 'CITIZEN';
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="flex min-h-screen relative">
      {isCitizen && !isLoginPage && <DesktopSidebar />}
      <main className={`flex-1 pb-16 md:pb-0 relative ${isCitizen && !isLoginPage ? 'md:ml-64' : ''}`}>
        {children}
      </main>
      {isCitizen && !isLoginPage && <Navbar />}
    </div>
  );
};

export default function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          {/* Public */}
          <Route path="/login" element={
            isAuthenticated ? <Navigate to={user?.role === 'CITIZEN' ? '/citizen/dashboard' : '/authority/dashboard'} replace /> : <Login />
          } />
          
          {/* Citizen Routes */}
          <Route path="/citizen/dashboard" element={<ProtectedRoute allowedRoles={['CITIZEN']}><CitizenDashboard /></ProtectedRoute>} />
          <Route path="/citizen/leakage" element={<ProtectedRoute allowedRoles={['CITIZEN']}><Leakage /></ProtectedRoute>} />
          <Route path="/citizen/report" element={<ProtectedRoute allowedRoles={['CITIZEN']}><ReportLeak /></ProtectedRoute>} />
          <Route path="/citizen/leaderboard" element={<ProtectedRoute allowedRoles={['CITIZEN']}><Leaderboard /></ProtectedRoute>} />
          <Route path="/citizen/leak/:id" element={<ProtectedRoute allowedRoles={['CITIZEN']}><LeakDetail /></ProtectedRoute>} />
          <Route path="/citizen/profile" element={<ProtectedRoute allowedRoles={['CITIZEN']}><Profile /></ProtectedRoute>} />

          
          {/* Authority Routes */}
          <Route path="/authority/dashboard" element={<ProtectedRoute allowedRoles={['AUTHORITY', 'ADMIN']}><AuthorityDashboard /></ProtectedRoute>} />

          {/* Fallbacks */}
          <Route path="/" element={<Home />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
