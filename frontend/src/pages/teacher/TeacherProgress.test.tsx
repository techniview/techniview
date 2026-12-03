import {
    act,
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import TeacherClassPage from "./TeacherClassPage";
import TeacherProblemPage from "./TeacherProblemPage";
import * as api from "../../api/analytics";
import type { AnalyticsMetrics, StudentProblemAnalytics } from "../../types/analytics";

vi.mock("../../api/analytics", () => ({
    getActiveStaffCourse: vi.fn(),
    getStaffCourses: vi.fn(),
    getAllClassMembers: vi.fn(),
    getAllClassAnalytics: vi.fn(),
    getProblemStudentMetrics: vi.fn(),
    getStudentProblemMetrics: vi.fn(),
}));

const course = {
    id: 5,
    name: "Algorithms",
    membership_role: "instructor",
    timezone: "UTC",
    withdrawn_at: null,
    archived_at: null,
    description: null,
} as const;
const students = ["Ada", "Grace"].map((name, index) => ({
    id: index + 1,
    user_id: index + 1,
    name,
    email: name + "@example.org",
    withdrawn_at: null,
    role: "student" as const,
}));
const metrics: AnalyticsMetrics = {
    assigned_count: 1,
    started_count: 0,
    completed_count: 0,
    completion_rate: 0,
    avg_completion_seconds: null,
    median_completion_seconds: null,
    total_valid_attempts: 0,
    total_retries: 0,
    avg_retries_per_student: null,
    errors: {
        wrong_answer: 0,
        compile_error: 0,
        runtime_error: 0,
        timeout: 0,
        resource_limit: 0,
    },
};
const problems = ["Sorting", "Searching"].map((title, i) => ({
    id: i + 1,
    title,
    difficulty: "easy" as const,
    origin: "imported" as const,
    state: "published" as const,
    tags: [],
}));

beforeEach(() => {
    vi.mocked(api.getActiveStaffCourse).mockResolvedValue(course);
    vi.mocked(api.getStaffCourses).mockResolvedValue([course]);
    vi.mocked(api.getAllClassMembers).mockResolvedValue(students);
    vi.mocked(api.getAllClassAnalytics).mockResolvedValue(
        problems.map((problem) => ({ problem, metrics })),
    );
});
afterEach(() => {
    cleanup();
    vi.resetAllMocks();
});

it.each([
    {
        Page: TeacherClassPage,
        label: "Problem",
        firstRow: "Ada",
        unavailableRow: "Grace",
        load: api.getProblemStudentMetrics,
    },
    {
        Page: TeacherProblemPage,
        label: "Student",
        firstRow: "Sorting",
        unavailableRow: "Searching",
        load: api.getStudentProblemMetrics,
    },
])(
    "cancels superseded $label requests and shows missing metrics separately",
    async ({ Page, label, firstRow, unavailableRow, load }) => {
        const pending = vi.mocked(load);
        let finishFirst!: (rows: StudentProblemAnalytics[]) => void;
        pending.mockReturnValueOnce(
            new Promise((resolve) => {
                finishFirst = resolve;
            }),
        );
        const row = {
            student: {
                id: 1,
                name: "Ada",
                email: "ada@example.org",
                role: "student" as const,
            },
            problem: {
                id: 1,
                title: "Sorting",
                difficulty: "easy" as const,
                origin: "imported" as const,
                state: "published" as const,
                tags: [],
            },
            metrics,
        };
        pending.mockResolvedValueOnce([row]);
        render(
            <MemoryRouter>
                <Page />
            </MemoryRouter>,
        );
        await waitFor(() => expect(pending).toHaveBeenCalledTimes(1));
        const firstSignal = pending.mock.calls[0]?.[2];
        fireEvent.change(screen.getByRole("combobox", { name: label }), {
            target: { value: "2" },
        });
        await screen.findByText("Not started");
        expect(firstSignal?.aborted).toBe(true);
        expect(pending).toHaveBeenCalledTimes(2);
        expect(pending).toHaveBeenLastCalledWith(5, 2, expect.any(AbortSignal));
        await act(async () =>
            finishFirst([
                {
                    ...row,
                    metrics: { ...metrics, started_count: 1, completed_count: 1 },
                },
            ]),
        );
        expect(
            within(screen.getByRole("row", { name: new RegExp(firstRow) })).getByText(
                "Not started",
            ),
        ).toBeTruthy();
        expect(
            within(
                screen.getByRole("row", { name: new RegExp(unavailableRow) }),
            ).getAllByText("Unavailable"),
        ).toHaveLength(3);
    },
);
