// page/attendance/Attendance.jsx
// Teacher screen: pick a course and a date, mark every student's status, then save.

import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { getDailyAttendance, markAttendance } from '../../services/attendanceService';
import AttendanceForm from '../../components/attendance/AttendanceForm';
import AttendanceTable from '../../components/attendance/AttendanceTable';

// Today's date as YYYY-MM-DD in the local timezone (toISOString alone would use UTC)
const today = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
}

function Attendance() {
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [courseId, setCourseId] = useState('');
    const [date, setDate] = useState(today());
    const [statuses, setStatuses] = useState({}); // { studentId: 'present' | 'absent' | 'late' }
    const [search, setSearch] = useState('');
    const [loaded, setLoaded] = useState(false); // true once the student list is shown
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

    // Load courses and active students once, when the page opens
    useEffect(() => {
        const loadCourses = async () => {
            try {
                const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
                setCourses(courseList);
                setStudents(studentRes.data);
            } catch (err) {
                setMessage({ type: 'error', text: 'Could not load courses or students. Is the backend running?' });
            }
        };
        loadCourses();
    }, []);

    // Changing the course or date means the shown list is outdated, so hide it
    const handleCourseChange = (value) => {
        setCourseId(value);
        setLoaded(false);
    }
    const handleDateChange = (value) => {
        setDate(value);
        setLoaded(false);
    }

    // Everyone starts as "present"; already saved records for this day override that
    const handleLoad = async () => {
        setLoading(true);
        setMessage(null);
        try {
            const records = await getDailyAttendance(courseId, date);
            const map = {};
            students.forEach((s) => {
                map[s.id] = 'present';
            });
            records.forEach((r) => {
                map[r.studentId] = r.status;
            });
            setStatuses(map);
            setLoaded(true);
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not load attendance records.' });
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (studentId, status) => {
        setStatuses((prev) => ({ ...prev, [studentId]: status }));
    };

    // Set the same status for every student with one click
    const handleSetAll = (status) => {
        const map = {};
        students.forEach((s) => {
            map[s.id] = status;
        });
        setStatuses(map);
    };

    // The backend saves one student per request, so end them all together
    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            await Promise.all(
                students.map((s) =>
                    markAttendance({
                        studentId: s.id,
                        courseId: Number(courseId),
                        date,
                        status: statuses[s.id] || 'present',
                    })
                )
            );
            setMessage({ type: 'success', text: 'Attendance saved successfully.' });
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not save attendance. Is the backend running?' });
        } finally {
            setSaving(false);
        }
    };

    // search by name or enrollment number
    const visibleStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return students;
        return students.filter((s) => s.name.toLowerCase().includes(q) || s.enrollmentNumber.toLowerCase().includes(q));
    }, [search, students]);

    const count = (status) => students.filter((s) => statuses[s.id] === status).length;

    return (
        <div className="mx-auto max-w-6xl space-y-5 p-6">
            {/* Breadcrumb and title */}
            <div>
                <p className="text-xs text-slate-500">
                    Dashboard &gt; <span className="text-slate-800">Attendance</span>
                </p>
                <h1 className="mt-2 text-xl font-semibold text-slate-900">Attendance</h1>
                <p className="text-sm text-slate-500">Mark daily attendance for a course.</p>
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

            <AttendanceForm
                courses={courses}
                courseId={courseId}
                date={date}
                onCourseChange={handleCourseChange}
                onDateChange={handleDateChange}
                onLoad={handleLoad}
                loading={loading}
            />

            {loaded && (
                <>
                    {/* Summary boxes */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { label: 'Present', value: count('present'), color: 'text-emerald-600' },
                            { label: 'Absent', value: count('absent'), color: 'text-red-600' },
                            { label: 'Late', value: count('late'), color: 'text-amber-600' },
                        ].map((box) => (
                            <div key={box.label} className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className={`text-2xl font-semibold ${box.color}`}>{box.value}</p>
                                <p className="text-xs text-slate-500">{box.label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="flex flex-wrap items-center gap-3 p-4">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name or enrollment no."
                                className="min-w-[220px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="button"
                                onClick={() => markAll('present')}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Mark all present
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Attendance'}
                            </button>
                        </div>
                        <AttendanceTable
                            students={visibleStudents}
                            statuses={statuses}
                            onStatusChange={handleStatusChange}
                        />
                    </div>
                </>
            )}
        </div>
    );
}

export default Attendance;