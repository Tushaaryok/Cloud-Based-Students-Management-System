// Services/classService.js
// API calls for course/subjects. Backend routes: /api/subjects
// (The frontend calls these "classes" because of the page names, but they map to the subjects API.)

import api from './api';

// list all courses; filters are optional: { className, division }
export const getAllClasses = (fielters= {}) =>
    api.get('/subjects',{params : filters }).then((res) => res.data);
export const getClassById = (id) =>
    api.get('/subjects/${id}').then((res) => res.data);

// create : { courseName, courseCode , className, division, facultyId, description }
export const createClass = (data) =>
    api.post('/subjects',data).then((res) => res.data);

export const updateClass = (id,data) =>
    api.post('/subjects/${id}', data).then((res) => res.data);

export const deleteClass = (id) =>
    api.post('/students/${id}').then((res) => res.data);

export const assignFaculty = (id, facultyId) =>
    api.patch('/students/${id}/assign-faculty', { facultyId}).then((res) => res.data);


    
