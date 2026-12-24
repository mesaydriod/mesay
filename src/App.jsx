
import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home.jsx';
import Login from './pages/admin/Login.jsx';

import AdminLayout from './components/AdminLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Dashboard from './pages/admin/Dashboard.jsx';
import Profile from './pages/admin/Profile.jsx';
import Projects from './pages/admin/Projects.jsx';
import Skills from './pages/admin/Skills.jsx';
import Certificates from './pages/admin/Certificates.jsx';
import Education from './pages/admin/Education.jsx';
import Messages from './pages/admin/Messages.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/admin/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="projects" element={<Projects />} />
          <Route path="skills" element={<Skills />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="education" element={<Education />} />
          <Route path="messages" element={<Messages />} />
        </Route>
      </Route>
    </Routes>
  );
}
