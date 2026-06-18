import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectBriefForm from './pages/ProjectBriefForm';
import ProjectDetail from './pages/ProjectDetail';
import Clients from './pages/Clients';
import Reports from './pages/Reports';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-studio-bg flex flex-col justify-center items-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-studio-border"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-studio-accent animate-spin"></div>
        </div>
        <p className="mt-4 text-studio-textMuted tracking-wider text-sm animate-pulse uppercase">Ak Bhuker Studio loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-studio-bg min-h-screen">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-studio-bg overflow-hidden text-studio-text">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar onToggleSidebar={toggleSidebar} />
        
        <main className="flex-1 overflow-y-auto bg-studio-bg">
          <Routes>
            <Route 
              path="/" 
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Project Manager', 'Music Composer/Producer', 'Client']}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/projects" 
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Project Manager', 'Music Composer/Producer', 'Client']}>
                  <Projects />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/projects/new" 
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Project Manager', 'Client']}>
                  <ProjectBriefForm />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/projects/:id" 
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Project Manager', 'Music Composer/Producer', 'Client']}>
                  <ProjectDetail />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/clients" 
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Project Manager', 'Music Composer/Producer']}>
                  <Clients />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/reports" 
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Project Manager', 'Music Composer/Producer']}>
                  <Reports />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
