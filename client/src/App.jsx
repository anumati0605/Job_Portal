import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Profile from './pages/seeker/Profile';
import ResumeBuilder from './pages/seeker/ResumeBuilder';
import MyApplications from './pages/seeker/MyApplications';
import EmployerDashboard from './pages/employer/EmployerDashboard';
import PostJob from './pages/employer/PostJob';
import Applicants from './pages/employer/Applicants';
import CompanyProfile from './pages/employer/CompanyProfile';
import AdminDashboard from './pages/admin/AdminDashboard';

const seeker = (el) => <ProtectedRoute roles={['jobseeker']}>{el}</ProtectedRoute>;
const employer = (el) => <ProtectedRoute roles={['employer']}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/profile" element={seeker(<Profile />)} />
          <Route path="/resume" element={seeker(<ResumeBuilder />)} />
          <Route path="/applications" element={seeker(<MyApplications />)} />

          <Route path="/employer" element={employer(<EmployerDashboard />)} />
          <Route path="/employer/jobs/new" element={employer(<PostJob />)} />
          <Route path="/employer/jobs/:id/edit" element={employer(<PostJob />)} />
          <Route path="/employer/jobs/:id/applicants" element={employer(<Applicants />)} />
          <Route path="/employer/company" element={employer(<CompanyProfile />)} />

          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer"><div className="container">Hirebook · Find work, build your resume, hire people.</div></footer>
    </>
  );
}
