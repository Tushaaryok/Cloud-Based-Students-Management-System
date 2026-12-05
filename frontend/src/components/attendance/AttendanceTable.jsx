// components/attendance/AttendanceTable.jsx
// Table of students with Present / Absent / Late buttons in each row.

const OPTIONS = [
    { value: 'present', label: 'Present', active: 'bg-emerald-600 border-emerald-600 text-white' },
    { value: 'absent', label: 'Absent', active: 'bg-red-600 border-red-600 text-white' },
    { value: 'late', label: 'Late', active: 'bg-amber-500 border-amber-500 text-white' }
];

// Two-letter initials for the round avatar, e.g. "Prince Nath" -> "PN"
const initials = (student) =>
    `${student.first_name?.[0] ?? ''}${student.last_name?.[0] ?? ''}`.toUpperCase();

function AttendanceTable({ students, statuses, onStatusChange }) {
    if (students.length === 0) {
        return <div className="p-10 text-center text-sm text-slate-500">No students found.</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-5 py-3 font-medium">Student</th>
                        <th className="px-5 py-3 font-medium">Enrollment No.</th>
                        <th className="px-5 py-3 font-medium">Class</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-100">
                            <td className="px-5 py-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                                        {initials(student)}
                                    </div>
                                    <span className="font-medium text-slate-800">
                                        {student.first_name} {student.last_name}
                                    </span>
                                </div>
                            </td>
                            <td className="px-5 py-3 text-slate-600">{student.enrollment_no}</td>
                            <td className="px-5 py-3 text-slate-600">
                                {student.class_name} {student.division}
                            </td>
                            <td className="px-5 py-3">
                                <div className="flex gap-2">
                                    {OPTIONS.map((option) => {
                                        const selected = statuses[student.id] === option.value;
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => onStatusChange(student.id, option.value)}
                                                className={`rounded-md border px-3 py-1 text-xs font-medium ${
                                                    selected
                                                        ? option.active
                                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                }`}
                                            >
                                                {option.label}
                                            </button>
                                        );
                                    }
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default AttendanceTable;