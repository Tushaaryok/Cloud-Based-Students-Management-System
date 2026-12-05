// page/classes/AddClass.jsx
// Form to add a new course/subject

import {useState } from 'react';
import {Link, usenavigate} from 'react-router-dom';
import { createClass } from '../../services/classService';

const inputClass = 
    'w- full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:oytline-none focus:ring-2 focus:ring-blue-500';
const labelClass = 'mb-1 block text-xs font-medium text-slate-600';

const emptyForm = { courseName: '', courseCode: '', className: '', division: '', description: '' };

function AddClass() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // One handler for every input: the field name decides which value changes
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createClass(form);
      navigate('/classes'); // back to the list after saving
    } catch (err) {
      // The backend sends a clear message, e.g. when the course code already exists
      setError(err.response?.data?.message || 'Could not save the course.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            Dashboard &gt; Courses &gt; <span className="text-slate-800">Add Course</span>
          </p>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">Add Course</h1>
          <p className="text-sm text-slate-500">Fill in the details to add a new subject.</p>
        </div>
        <Link
          to="/classes"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Back to Courses
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Course name *</label>
            <input name="courseName" value={form.courseName} onChange={handleChange} required placeholder="e.g. Mathematics" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Course code *</label>
            <input name="courseCode" value={form.courseCode} onChange={handleChange} required placeholder="e.g. MATH101" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Class *</label>
            <input name="className" value={form.className} onChange={handleChange} required placeholder="e.g. 3rd" className={inputClass} />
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
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Short description (optional)" className={inputClass} />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setForm(emptyForm)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Course'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddClass;
