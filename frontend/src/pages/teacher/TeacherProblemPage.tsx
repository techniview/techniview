import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getAllClassAnalytics,
    getAllClassMembers,
    getStudentProblemMetrics,
    getStaffCourses,
    type ClassMember,
    type Course,
} from "../../api/analytics";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import type { AnalyticsMetrics, ProblemAnalytics } from "../../types/analytics";

type ProblemRow = {
    problem: ProblemAnalytics["problem"];
    metrics: AnalyticsMetrics | null;
    unavailable: boolean;
};

function formatTime(seconds: number | null): string {
    if (seconds === null) {
        return "Not completed";
    }
    if (seconds < 60) {
        return `${Math.round(seconds)} sec`;
    }
    return `${(seconds / 60).toFixed(1)} min`;
}

function statusFor(metrics: AnalyticsMetrics | null): string {
    if (metrics === null || metrics.started_count === 0) {
        return "Not started";
    }
    if (metrics.completed_count === 0) {
        return "In progress";
    }
    return "Completed";
}

export default function TeacherProblemPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState("");
    const [course, setCourse] = useState<Course | null>(null);
    const [students, setStudents] = useState<ClassMember[]>([]);
    const [problems, setProblems] = useState<ProblemAnalytics[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState("");
    const [rows, setRows] = useState<ProblemRow[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingProgress, setIsLoadingProgress] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isCurrent = true;

        void getStaffCourses()
            .then((staffCourses) => {
                if (!isCurrent) return;
                if (staffCourses.length === 0) {
                    throw new Error("No active classes found.");
                }
                const firstCourse = staffCourses[0];
                if (!firstCourse) {
                    throw new Error("No active classes found.");
                }
                setCourses(staffCourses);
                setSelectedCourseId(String(firstCourse.id));
            })
            .catch(() => {
                if (isCurrent) {
                    setError("We could not load your classes.");
                }
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        if (!selectedCourseId) return;
        let isCurrent = true;
        setIsLoading(true);
        setError(null);
        setSelectedStudentId("");

        async function loadCourseProgress() {
            try {
                const selectedCourse = courses.find(
                    (item) => String(item.id) === selectedCourseId,
                );
                if (!selectedCourse) throw new Error("Class unavailable.");
                const [members, courseProblems] = await Promise.all([
                    getAllClassMembers(selectedCourse.id),
                    getAllClassAnalytics(selectedCourse.id),
                ]);
                if (!isCurrent) return;
                const classStudents = members.filter(
                    (member) => member.role === "student",
                );
                setCourse(selectedCourse);
                setStudents(classStudents);
                setProblems(courseProblems);
                setSelectedStudentId(
                    classStudents[0] ? String(classStudents[0].user_id) : "",
                );
            } catch {
                if (isCurrent) {
                    setError("We could not load the class problem progress.");
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        }

        void loadCourseProgress();
        return () => {
            isCurrent = false;
        };
    }, [courses, selectedCourseId]);

    useEffect(() => {
        if (!course || !selectedStudentId) {
            setRows([]);
            setIsLoadingProgress(false);
            return;
        }

        const controller = new AbortController();
        setIsLoadingProgress(true);
        void getStudentProblemMetrics(
            course.id,
            Number(selectedStudentId),
            controller.signal,
        )
            .then((results) => {
                if (controller.signal.aborted) return;
                const metricsById = new Map(
                    results.map((row) => [row.problem.id, row.metrics]),
                );
                setRows(
                    problems.map(({ problem }) => {
                        const metrics = metricsById.get(problem.id);
                        return {
                            problem,
                            metrics: metrics ?? null,
                            unavailable: metrics === undefined,
                        };
                    }),
                );
            })
            .catch(() => {
                if (controller.signal.aborted) return;
                setRows(
                    problems.map(({ problem }) => ({
                        problem,
                        metrics: null,
                        unavailable: true,
                    })),
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoadingProgress(false);
            });
        return () => controller.abort();
    }, [course, problems, selectedStudentId]);

    if (isLoading) {
        return <LoadingState message="Loading problem progress..." />;
    }
    if (error) {
        return <ErrorState message={error} />;
    }

    const selectedStudent = students.find(
        (student) => String(student.user_id) === selectedStudentId,
    );

    return (
        <div className="teacher-problem-page">
            <header className="page-header">
                <h1>Student Problem Progress</h1>
                <p>
                    Review one student&apos;s progress across every problem in{" "}
                    {course?.name ?? "the class"}.
                </p>
            </header>

            <section aria-labelledby="student-heading" className="filter-panel">
                <div>
                    <h2 id="student-heading">Choose a class and student</h2>
                    <p>Review a student&apos;s progress across this class.</p>
                </div>
                <div className="filter-controls">
                    <label>
                        Class
                        <select
                            aria-label="Class"
                            onChange={(event) =>
                                setSelectedCourseId(event.target.value)
                            }
                            value={selectedCourseId}
                        >
                            {courses.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Student
                        <select
                            aria-label="Student"
                            onChange={(event) =>
                                setSelectedStudentId(event.target.value)
                            }
                            value={selectedStudentId}
                        >
                            {students.length === 0 && (
                                <option value="">No students found</option>
                            )}
                            {students.map((student) => (
                                <option key={student.user_id} value={student.user_id}>
                                    {student.name}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </section>

            {selectedStudent && (
                <p>
                    Showing progress for <strong>{selectedStudent.name}</strong>
                </p>
            )}

            {isLoadingProgress ? (
                <LoadingState message="Loading student problem progress..." />
            ) : (
                <div className="table-wrapper">
                    <table>
                        <caption className="visually-hidden">
                            Problem progress for the selected student
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">Problem</th>
                                <th scope="col">Difficulty</th>
                                <th scope="col">Status</th>
                                <th scope="col">Time to complete</th>
                                <th scope="col">Retries</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(({ problem, metrics, unavailable }) => (
                                <tr key={problem.id}>
                                    <th scope="row">
                                        <Link to={`/teacher/problems/${problem.id}`}>
                                            {problem.title}
                                        </Link>
                                    </th>
                                    <td>{problem.difficulty}</td>
                                    <td>
                                        {unavailable
                                            ? "Unavailable"
                                            : statusFor(metrics)}
                                    </td>
                                    <td>
                                        {unavailable
                                            ? "Unavailable"
                                            : formatTime(
                                                  metrics?.avg_completion_seconds ??
                                                      null,
                                              )}
                                    </td>
                                    <td>
                                        {unavailable
                                            ? "Unavailable"
                                            : (metrics?.total_retries ?? 0)}
                                    </td>
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr>
                                    <td colSpan={5}>No problems found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
