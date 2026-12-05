// pages/exams/ExamResults.jsx
// Pick a student and a semester to see subject-wise marks, the overall result,
// and correct any marks entry that was typed wrongly.

import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { getSemesterResult, updateMarks } from '../../services/examService';

const SEMESTERS = Array.from({ length: 8 }, (_, i) => `semester ${i + 1}`); // [1,2,3,4,5,6,7,8]

const selectClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

// Badge colors for each grade
const gradeBadge = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'bg-emerald-50 text-emerald-700';
    if (grade === 'B+' || grade === 'B') return 'bg-amber-50 text-amber-700';
    if (grade === 'C+' || grade === 'C') return 'bg-yellow-50 text-yellow-700';
    if (grade === 'D' || grade === 'E') return 'bg-red-50 text-red-700';
    return 'bg-slate-50 text-slate-700'; // for F or any other grade
}

function ExamResults() {

    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [studentId, setStudentId] = useState('');
    const [semester, setSemester] = useState('');
    const [data, setData] = useState(null); // { subjects: [...], result: {...} }
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    // inline editing state: which row is open and its new values
    const [editingId, setEditingId] = useState(null);
    const [editObtained, setEditObtained] = useState('');
    const [editMax, setEditMax] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
                setCourses(courseList);
                setStudents(studentRes.data);
            } catch (err) {
                setMessage({ type: 'error', text: 'Could not load students or courses. Is the backend running?' });
            }
        };
        loadData();
    }, []);

    const loadResult = async () => {
        setloading(true);
        setMessage(null);
        try {
            setData(await getSemesterResult(studentId, semester));
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not load the result. Is the backend running?' });
        } finally {
            setloading(false);
        }
    };

    const startEdit = (row) => {
        setEditingId(row.Id);
        setEditObtained(row.obtainedMarks);
        setEditMax(row.maxMarks);
    }

    // save the corrected marks; the backend recalculates the grade 
    const saveEdit = async (row) => {
        const Obtained = Number(editObtained);
        const Max = Number(editMax);
        if (Obtained < 0 || Max <= 0 || Obtained > Max) {
            setMessage({ type: 'error', text: 'Invalid marks. Obtained must be >= 0 and <= Max, and Max must be > 0.' });
            return;
        }
        try {
            await updateMarks(row.Id, { marksObtained: Obtained, maxMarks: Max });
            setEditingId(null);
            setMessage({ type: 'success', text: 'Marks updated successfully.' });
            await loadResult(); // refresh the table
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not update marks. Is the backend running?' });
        }
    };

    const courseName = (id) => courses.find((c) => c.id === id)?.courseName || `Course ${id}`;

    const editInput = 'w-20 rounded-md border border-slate-300 px-2 py-1 text-sm';

    return (
        <div className="max-auto max-w-6xl space-y-5 p-6">  
            <div>
                <p className="text-xs text-slate-500">
                    Dashboard &gt; Exams &gt; <span className="text-slate-800">Results</span>
                </p>
                <h1 className="mt-2 text-xl font-semibold text-slate-900">Exam Results</h1>
                <p className="text-sm text-slate-500">View a subject wise marks and overall grade of a student.</p>
            </div>

            {message && (
                <div
                    className={`rounded-lg border px-4 py-3 text-sm ${message.type === 'success' 
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-red-200 bg-red-50 text-red-700'
                    }`} 
                    >
                        {message.text}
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
          <label className="mb-1 block text-xs font-medium text-slate-600">Semester</label>
          <select value={semester} onChange={(e) => setSemester(e.target.value)} className={selectClass}>
            <option value="">Select semester</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={loadResult}
          disabled={!studentId || !semester || loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Show Result'}
        </button>
      </div>

      {data && (
        <>
          {/* Overall result boxes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-semibold text-slate-900">
                {data.result.totalObtained} / {data.result.totalMax}
              </p>
              <p className="text-xs text-slate-500">Total marks</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-semibold text-slate-900">{data.result.percentage}%</p>
              <p className="text-xs text-slate-500">Percentage</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-semibold text-blue-600">{data.result.grade}</p>
              <p className="text-xs text-slate-500">Overall grade</p>
            </div>
          </div>

          {/* Subject-wise table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            {data.subjects.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No marks entered for this semester yet.
              </div>
            ) : (
                <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Subject</th>
                    <th className="px-5 py-3 font-medium">Exam</th>
                    <th className="px-5 py-3 font-medium">Obtained</th>
                    <th className="px-5 py-3 font-medium">Maximum</th>
                    <th className="px-5 py-3 font-medium">Grade</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.subjects.map((row) => {
                    const editing = editingId === row.id;
                    return (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium text-slate-800">{courseName(row.courseId)}</td>
                        <td className="px-5 py-3 text-slate-600">{row.examType}</td>
                        <td className="px-5 py-3 text-slate-700">
                          {editing ? (
                            <input type="number" value={editObtained} onChange={(e) => setEditObtained(e.target.value)} className={editInput} />
                          ) : (
                            row.marksObtained
                          )}
                        </td>
                        <td className="px-5 py-3 text-slate-700">
                          {editing ? (
                            <input type="number" value={editMax} onChange={(e) => setEditMax(e.target.value)} className={editInput} />
                          ) : (
                            row.maxMarks
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${gradeBadge(row.grade)}`}>
                            {row.grade}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          {editing ? (
                            <div className="flex justify-end gap-3 text-xs font-medium">
                              <button type="button" onClick={() => saveEdit(row.id)} className="text-blue-600 hover:underline">
                                Save
                              </button>
                              <button type="button" onClick={() => setEditingId(null)} className="text-slate-500 hover:underline">
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button type="button" onClick={() => startEdit(row)} className="text-xs font-medium text-blue-600 hover:underline">
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default ExamResult;