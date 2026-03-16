import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StudentsList from './pages/StudentsList';
import StudentForm from './pages/StudentForm';
import CourseList from './pages/courses/CourseList';
import CourseForm from './pages/courses/CourseForm';
import EnrollmentList from './pages/enrollments/EnrollmentList';
import GradeList from './pages/grades/GradeList';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOTP from './pages/auth/VerifyOTP';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          
          {/* Public Routes (Login, Register) */}
          <Route element={<PublicRoute />}>
             <Route path="/login" element={<Login />} />
             <Route path="/register" element={<Register />} />
             <Route path="/verify-otp" element={<VerifyOTP />} />
          </Route>

          {/* Protected Routes (Dashboard, App) */}
          <Route element={<ProtectedRoute />}>
             <Route path="/" element={<Layout />}>
               <Route index element={<Dashboard />} />
               
               {/* Admin Only Routes - handled internally or by extending ProtectedRoute */}
               <Route path="students" element={<StudentsList />} />
               <Route path="students/edit/:id" element={<StudentForm />} />
               
               <Route path="courses" element={<CourseList />} />
               <Route path="courses/new" element={<CourseForm />} />
               <Route path="courses/edit/:id" element={<CourseForm />} />

               <Route path="enrollments" element={<EnrollmentList />} />
               <Route path="grades" element={<GradeList />} />
             </Route>
          </Route>
          
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
