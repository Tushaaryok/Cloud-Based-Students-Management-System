// pages/classes/ClassDetails.jsx
// Details of one course, with edit, faculty assignment and delete.

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getClassById, updateClass, deleteClass, assignFaculty } from '../../services/classService';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500';
const labelClass = 'mb-1 block text-xs font-medium text-slate-600';

function ClassDetails() {
  const { id } = useParams(); // course id from the URL (/classes/:id)
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [facultyId, setFacultyId] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

  // Fill the page and the edit form from one course record
  const showCourse = (data) => {
    setCourse(data);
    setForm({
      courseName: data.courseName,
      courseCode: data.courseCode,
      className: data.className,
      division: data.division || '',
      description: data.description || '',
    });
    setFacultyId(data.facultyId ?? '');
  };

  useEffect(() => {
    const loadCourse = async () => {
      try {
        showCourse(await getClassById(id));
      } catch (err) {
        setMessage({ type: 'error', text: err.response?.data?.message || 'Could not load the course.' });
      } finally {
        setLoading(false);
      }
    };
    loadCourse();
  }, [id]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await updateClass(id, { ...form, division: form.division || null });
      showCourse(res.data);
      setEditing(false);
      setMessage({ type: 'success', text: 'Course updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not update the course.' });
    }
  };

  const handleAssign = async () => {
    try {
      const res = await assignFaculty(id, facultyId === '' ? null : Number(facultyId));
      showCourse(res.data);
      setMessage({ type: 'success', text: 'Faculty assigned.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not assign faculty.' });
    }
  };

  const handleDelete = async () => {
    const ok = window.confirm('Delete this course? Its attendance and marks records will also be deleted.');
    if (!ok) return;
    try {
      await deleteClass(id);
      navigate('/classes');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete the course.' });
    }
  };

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;

  // One row of the details card
  const Row = ({ label, value }) => (
    <div className="flex justify-between border-b border-slate-100 py-3 text-sm last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{value || '-'}</span>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            Dashboard &gt; Courses &gt; <span className="text-slate-800">Details</span>
          </p>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">{course?.courseName || 'Course'}</h1>
        </div>
        <Link
          to="/classes"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Back to Courses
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

      {course && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            {editing ? (
              <form onSubmit={handleSave}>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Course name *</label>
                    <input name="courseName" value={form.courseName} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Course code *</label>
                    <input name="courseCode" value={form.courseCode} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Class *</label>
                    <input name="className" value={form.className} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Division</label>
                    <select name="division" value={form.division} onChange={handleChange} className={inputClass}>
                      <option value="">All divisions</option>
                      {['A', 'B', 'C', 'D'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>Description</label>
                    <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputClass} />
                  </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      showCourse(course); // throw away unsaved changes
                      setEditing(false);
                    }}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    Update Course
                  </button>
                </div>
              </form>
            ) : (
              <>
                <Row label="Course name" value={course.courseName} />
                <Row label="Course code" value={course.courseCode} />
                <Row label="Class" value={course.className} />
                <Row label="Division" value={course.division} />
                <Row label="Faculty ID" value={course.facultyId} />
                <Row label="Description" value={course.description} />
                <div className="mt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Edit Course
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Faculty assignment */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-slate-900">Assign faculty</h2>
            <p className="mb-4 text-xs text-slate-500">Enter the faculty (teacher) ID who teaches this course.</p>
            <div className="flex gap-3">
              <input
                type="number"
                value={facultyId}
                onChange={(e) => setFacultyId(e.target.value)}
                placeholder="Faculty ID"
                className={`${inputClass} max-w-xs`}
              />
              <button
                type="button"
                onClick={handleAssign}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Assign
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ClassDetails;
