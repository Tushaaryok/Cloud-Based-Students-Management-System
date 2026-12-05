// components/attendance/AttendanceForm.jsx
// filter bar of the attendance page: choose a course and a date, then load the student list.

function AttendanceForm({ courses, courseId, date, onCourseChange, onDateChange, onLoad, loading }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* Course dropdown, filled from the courses API */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Course / Subject</label>
                    <select
                        value={courseId}
                        onChange={(e) => onCourseChange(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select a course</option>
                        {courses.map((course) => (
                            <option key={course.id} value={course.id}>
                                {course.courseName} ({course.courseCode})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Date picker */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                {/* Load button is disabled until both fields are filled */}
                <button
                    type="button"
                    onClick={onLoad}
                    disabled={!courseId || !date || loading}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {loading ? 'Loading...' : 'Load Students'}
                </button>
            </div>
        </div>
    );
}
export default AttendanceForm;