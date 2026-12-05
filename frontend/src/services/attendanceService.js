// services/attendanceService.js
// API calls for attendance-related. Backend routes: /api/attendance
import api from './api';

//Mark (or update) attendance for one student : { studentId, courseId, date, status }
export const markAttendance = (data) =>
    api.post('/attendance/mark', data).then((res) => res.data);

// All attendance records of one course on one date
export const getDailyAttendance = (courseId, date) =>
    api.get('/attendance/daily', { params: {courseId, date}}).then((res) => res.data);

// One student's records for a month (month: 1-12)
export const getMonthlyAttendance = (studentId, courseId, month, year) =>
    api.get('/attendance/monthly', { params: {studentId, courseId, month, year}}).then((res) => res.data);

// Attendance percentage of one student in one course
export const getAttendancePercentage = (studentId, courseId) =>
    api.get('/attendance/percentage', { params: {studentId, courseId}}).then((res) => res.data);

// Full attendance history of one student (courseId is optional)
export const getAttendanceHistory = (studentId, courseId = null) =>
    api.get('/attendance/history', { params: {studentId, courseId}}).then((res) => res.data);
