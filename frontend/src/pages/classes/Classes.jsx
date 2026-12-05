// pages/classes/Classes.jsx
// List of all courses/subjects with search, class filter, view and delete.

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllClasses, deleteClass } from '../../services/classService';

function Classes() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

  // Load all courses when the page opens
  useEffect(() => {
    const loadCourses = async () => {
      try {
        setCourses(await getAllClasses());
      } catch (err) {
        setMessage({ type: 'error', text: 'Could not load courses. Is the backend running?' });
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  // Deleting a course also removes its attendance and marks (database cascade), so ask first
  const handleDelete = async (course) => {
    const ok = window.confirm(
      `Delete "${course.courseName}"? Its attendance and marks records will also be deleted.`
    );
    if (!ok) return;
    try {
      await deleteClass(course.id);
      setCourses((prev) => prev.filter((c) => c.id !== course.id));
      setMessage({ type: 'success', text: 'Course deleted.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete the course.' });
    }
  };

  // Unique class names for the filter dropdown
  const classNames = useMemo(() => [...new Set(courses.map((c) => c.className))], [courses]);

  const visibleCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesSearch = !q || `${c.courseName} ${c.courseCode}`.toLowerCase().includes(q);
      const matchesClass = !classFilter || c.className === classFilter;
      return matchesSearch && matchesClass;
    });
  }, [courses, search, classFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      {/* Breadcrumb, title and add button */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            Dashboard &gt; <span className="text-slate-800">Courses</span>
          </p>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">Courses</h1>
          <p className="text-sm text-slate-500">View and manage all subjects.</p>
        </div>
        <Link
          to="/classes/add"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add Course
        </Link>
      </div>

      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Summary boxes */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-2xl font-semibold text-slate-900">{courses.length}</p>
          <p className="text-xs text-slate-500">Total courses</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-2xl font-semibold text-slate-900">{classNames.length}</p>
          <p className="text-xs text-slate-500">Classes</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Search and class filter */}
        <div className="flex flex-wrap gap-3 p-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by course name or code"
            className="min-w-[220px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Classes</option>
            {classNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading...</div>
        ) : visibleCourses.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No courses found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Course</th>
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Class</th>
                  <th className="px-5 py-3 font-medium">Division</th>
                  <th className="px-5 py-3 font-medium">Faculty ID</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleCourses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-800">{course.courseName}</td>
                    <td className="px-5 py-3 text-slate-600">{course.courseCode}</td>
                    <td className="px-5 py-3 text-slate-600">{course.className}</td>
                    <td className="px-5 py-3 text-slate-600">{course.division || '-'}</td>
                    <td className="px-5 py-3 text-slate-600">{course.facultyId || '-'}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-4 text-xs font-medium">
                        <Link to={`/classes/${course.id}`} className="text-blue-600 hover:underline">
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(course)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Classes;
