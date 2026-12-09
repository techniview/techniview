import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { getCurrentUser, login } from "./api/auth";
import { ApiRequestError } from "./api/client";
import ProtectedRoute from "./auth/ProtectedRoute";
import { AuthProvider } from "./auth/AuthProvider";
import LoginPage from "./pages/LoginPage";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("./api/auth", () => ({ getCurrentUser: vi.fn(), login: vi.fn() }));

const expired = new ApiRequestError("Session expired", 401, "unauthenticated");
const student = {
    id: 1,
    name: "Ada",
    email: "ada@example.org",
    role: "student" as const,
};

afterEach(() => {
    cleanup();
    vi.resetAllMocks();
});

function renderLogin() {
    render(
        <MemoryRouter initialEntries={["/login"]}>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/student/courses"
                            element={<h1>Authenticated dashboard</h1>}
                        />
                    </Route>
                </Routes>
            </AuthProvider>
        </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText("Email address"), {
        target: { value: student.email },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("session and login", () => {
    it("redirects an expired session to login", async () => {
        vi.mocked(getCurrentUser).mockRejectedValue(expired);
        render(<App />);
        expect(
            await screen.findByRole("heading", { name: /welcome back/i }),
        ).toBeTruthy();
    });
    it("retries an unavailable session check on a protected route", async () => {
        window.history.replaceState(null, "", "/student/courses");
        vi.mocked(getCurrentUser)
            .mockRejectedValueOnce(new TypeError("offline"))
            .mockRejectedValueOnce(expired);
        render(<App />);
        expect(
            await screen.findByText("We could not check your session."),
        ).toBeTruthy();
        expect(window.location.pathname).toBe("/student/courses");
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(
            await screen.findByRole("heading", { name: /welcome back/i }),
        ).toBeTruthy();
    });
    it("uses the login response while an earlier session check is still pending", async () => {
        let failInitial!: (reason: Error) => void;
        const initial = new Promise<typeof student>((_, reject) => {
            failInitial = reject;
        });
        vi.mocked(getCurrentUser).mockReturnValue(initial);
        vi.mocked(login).mockResolvedValue(student);
        renderLogin();
        expect(await screen.findByText("Authenticated dashboard")).toBeTruthy();
        await act(async () => failInitial(expired));
        expect(screen.getByText("Authenticated dashboard")).toBeTruthy();
        expect(vi.mocked(getCurrentUser)).toHaveBeenCalledTimes(1);
    });
    it.each([
        [expired, "The email or password is incorrect."],
        [new ApiRequestError("Limited", 429, null), "Too many sign-in attempts."],
        [
            new ApiRequestError("Unavailable", 503, null),
            "The sign-in service is unavailable.",
        ],
        [new TypeError("network"), "Could not reach the sign-in service."],
    ])("reports login failure %s", async (cause, message) => {
        vi.mocked(getCurrentUser).mockRejectedValue(expired);
        vi.mocked(login).mockRejectedValue(cause);
        renderLogin();
        expect((await screen.findByRole("alert")).textContent).toContain(message);
    });
});
