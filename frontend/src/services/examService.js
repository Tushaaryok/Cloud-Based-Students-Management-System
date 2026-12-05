// services/examService.js
// API calls for marks/results. Backend routes: /api/results
import api from './api';

// Add marks : { studentId, courseId, semester, examType, marksobtained, maxmarks }
// The grade is calculated by the backend automatically
export const addMarks = (data) =>
    api.post('/results', data).then((res) => res.data);

// Correct an existing marks record by its id
export const updateMarks = (id, data) =>
    api.put(`/results/${id}`, data).then((res) => res.data);

// All marks of one student in one course
export const getSubjectMarks = (studentId, courseId) =>
    api.get('/results/subject', { params: { studentId, courseId } }).then((res) => res.data);

// Overall results of one student for a semester
export const getSemesterResults = (studentId, semester) =>
    api.get('/results/semester', { params: { studentId, semester } }).then((res) => res.data);
