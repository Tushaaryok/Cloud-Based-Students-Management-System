// pages/exams/resultEntry.jsx
// Teacher screen: enter the marks of one student for one subject.
// The grade is calculated by the backend, so only marks are typed here.

import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { addMarks } from '../../services/examService';

const SEMESTERS = Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`);
const EXAM_TYPES = ['Internal', 'Midterm', 'Final'];

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500';
const labelClass = 'mb-1 block text-xs font-medium text-slate-600';

const emptyForm = {
  studentId: '',
  courseId: '',
  semester: '',
  examType: 'Final',
  marksObtained: '',
  maxMarks: '100',
};

function ResultEntry() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

  // Fill the student and course dropdowns when the page opens
  useEffect(() => {
    const loadData = async () => {
      try {
        const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
        setCourses(courseList);
        setStudents(studentRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    loadData();
  }, []);

  // One handler for every input: the field name decides which value changes
    const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const obtained = Number(form.marksObtained);
    const max = Number(form.maxMarks);

    // Basic checks before calling the backend
    if (obtained < 0 || max < 0) {
      setMessage({ type: 'error', text: 'Please enter valid numeric values for marks.' });
      return;
    }

    if (obtained > max) {
      setMessage({ type: 'error', text: 'Marks obtained must be between 0 and maximum marks.' });
      return;
    }

    setSaving(true);
    try {
      const res = await addMarks({
        studentId: form.studentId,
        courseId: form.courseId,
        semester: form.semester,
        examType: form.examType,
        marksObtained: obtained,
        maxMarks: max
      });
      setMessage({ type: 'success', text: 'Marks added successfully.' });
      setForm(emptyForm); // Reset the form after successful submission
    } catch (error) {
      console.error('Error adding marks:', error);
      setMessage({ type: 'error', text: 'Could not add marks. Is the backend running?' });
    } finally {
      setSaving(false);
    }
    };

     return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div>
        <p className="text-xs text-slate-500">
          Dashboard &gt; Marks &gt; <span className="text-slate-800">Enter Marks</span>
        </p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">Enter Marks</h1>
        <p className="text-sm text-slate-500">Add the marks of a student for one subject.</p>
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

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Student *</label>
            <select name="studentId" value={form.studentId} onChange={handleChange} required className={inputClass}>
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.first_name} {s.last_name} ({s.enrollment_no})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Course / Subject *</label>
            <select name="courseId" value={form.courseId} onChange={handleChange} required className={inputClass}>
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName} ({c.courseCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Semester *</label>
            <select name="semester" value={form.semester} onChange={handleChange} required className={inputClass}>
              <option value="">Select semester</option>
              {SEMESTERS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Exam type *</label>
            <select name="examType" value={form.examType} onChange={handleChange} required className={inputClass}>
              {EXAM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Marks obtained *</label>
            <input
              type="number"
              name="marksObtained"
              value={form.marksObtained}
              onChange={handleChange}
              min="0"
              step="0.5"
              required
              placeholder="e.g. 75"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Maximum marks *</label>
            <input
              type="number"
              name="maxMarks"
              value={form.maxMarks}
              onChange={handleChange}
              min="1"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => {
              setForm(emptyForm);
              setMessage(null);
            }}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Marks'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ResultEntry;
