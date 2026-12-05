// routes/AppRoutes.jsx
// All page URLs of the app. Every page is shown inside DashboardLayout (sidebar + content).
// Prince's student routes (/students, /students/add, ...) should be added in the marked place.

import { Routes, Route, Navigate } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout';

import Attendance from '../pages/attendance/Attendance';
import AttendanceReport from '../pages/attendance/AttendanceReport';
import ExamResult from '../pages/exams/ExamResult';
import ResultEntry from '../pages/exams/ResultEntry';
import Classes from '../pages/classes/Classes';
import AddClass from '../pages/classes/AddClass';
import ClassDetails from '../pages/classes/ClassDetails';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        {/* Open the attendance page by default */}
        <Route path="/" element={<Navigate to="/attendance" replace />} />

        {/* Attendance */}
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/attendance/report" element={<AttendanceReport />} />

        {/* Marks / results */}
        <Route path="/marks" element={<ExamResult />} />
        <Route path="/marks/add" element={<ResultEntry />} />

        {/* Courses */}
        <Route path="/classes" element={<Classes />} />
        <Route path="/classes/add" element={<AddClass />} />
        <Route path="/classes/:id" element={<ClassDetails />} />

        {/* Add Prince's student routes here */}

        <Route path="*" element={<div className="p-6 text-sm text-slate-500">Page not found.</div>} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
