// page/attendance/AttendanceReport.jsx
// Pick a student and a course to see the attendance percentage and the full history.

import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { getAttendancePercentage, getAttendanceHistory } from '../../services/attendanceService';

const BADGE = {
  present: 'bg-emerald-50 text-emerald-700',
  absent: 'bg-red-50 text-red-700',
  late: 'bg-amber-50 text-amber-700',
};

const selectClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

function AttendanceReport() {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [studentId, setStudentId] = useState('');
    const [courseId, setCourseId] = useState('');
    const [summary, setSummary] = useState(null); // percentage data from the backend
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(''); 

    // Fill both dropdowns when the page opens
    useEffect(() => {
        const loadData = async () => {
            try {
                const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
                setCourses(courseList);
                setStudents(studentRes.data);
            } catch (err) {
                setError('Could not load students or courses. Is the backend running?');
            }
        };
        loadData();
    }, []);

    const handleShow = async () => {
        setLoading(true);
        setError('');
        try {
            const [percentage, records] = await Promise.all([
                getAttendancePercentage(studentId, courseId),
                getAttendanceHistory(studentId, courseId), 
            ]);
            setSummary(percentage);
            setHistory(records);
        } catch (err) {
            setError('Could not load the report.');
        } finally {
            setLoading(false);
        }
    };

     // Show the course name instead of its id in the history table
  const courseName = (id) => courses.find((c) => c.id === id)?.courseName || `Course ${id}`;

  const lowAttendance = summary && summary.percentage < 75; // below 75% is flagged

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      <div>
        <p className="text-xs text-slate-500">
          Dashboard &gt; Attendance &gt; <span className="text-slate-800">Report</span>
        </p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">Attendance Report</h1>
        <p className="text-sm text-slate-500">Percentage and history of a student in a course.</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 items-end gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Student</label>
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className={selectClass}>
            <option value="">Select student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.first_name} {s.last_name} ({s.enrollment_no})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Course / Subject</label>
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className={selectClass}>
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.courseName} ({c.courseCode})
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={handleShow}
          disabled={!studentId || !courseId || loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Show Report'}
        </button>
      </div>

      {summary && (
        <>
          {/* Summary boxes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-semibold text-slate-900">{summary.totalClasses}</p>
              <p className="text-xs text-slate-500">Total classes</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-semibold text-emerald-600">{summary.present}</p>
              <p className="text-xs text-slate-500">Present</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className={`text-2xl font-semibold ${lowAttendance ? 'text-red-600' : 'text-emerald-600'}`}>
                {summary.percentage}%
              </p>
              <p className="text-xs text-slate-500">
                Attendance {lowAttendance ? '(below 75%)' : ''}
              </p>
            </div>
          </div>

          {/* History table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            {history.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No attendance records yet.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Course</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 text-slate-700">
                        {new Date(r.date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-5 py-3 text-slate-700">{courseName(r.courseId)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${BADGE[r.status]}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default AttendanceReport;
