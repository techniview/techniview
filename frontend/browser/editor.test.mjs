import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import process from "node:process";
import test from "node:test";
import puppeteer from "puppeteer-core";
import { preview } from "vite";

function executablePath() {
    if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
    for (const name of ["google-chrome", "chromium", "chromium-browser"]) {
        try {
            return execFileSync("which", [name], {
                encoding: "utf8",
                stdio: ["ignore", "pipe", "ignore"],
            }).trim();
        } catch {
            // Try the next browser name.
        }
    }
    throw new Error("Set CHROME_BIN to your Chromium or Chrome executable.");
}

test(
    "edits and submits code with only same-origin assets",
    { timeout: 45000 },
    async (t) => {
        const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
        t.after(() => server.close());
        const origin = new URL(server.resolvedUrls.local[0]).origin;
        const browser = await puppeteer.launch({
            executablePath: executablePath(),
        });
        t.after(() => browser.close());
        const page = await browser.newPage();
        const requests = [];
        const source = "print('hello')";
        const fixtures = {
            "/auth/me": {
                id: 1,
                name: "Ada",
                email: "ada@example.org",
                role: "student",
            },
            "/courses": { items: [], total: 0 },
            "/problems/11": {
                id: 11,
                title: "Greeting",
                difficulty: "easy",
                origin: "imported",
                state: "published",
                tags: [],
                prompt: "Print a greeting.",
                execution_mode: "stdin",
                starter_code: "",
                public_tests: [],
                test_count: 1,
                assignment_contexts: [],
            },
            "/submissions": {
                id: 42,
                done: false,
                phase: "queued",
                status: "queued",
                completed_count: 0,
                test_count: 1,
                public_results: [],
            },
        };
        await page.setRequestInterception(true);
        page.on("request", async (request) => {
            const url = new URL(request.url());
            if (!["http:", "https:"].includes(url.protocol)) return request.continue();
            if (url.origin !== origin) {
                requests.push(url.href);
                return request.abort();
            }
            if (!url.pathname.startsWith("/techniview/api/")) return request.continue();
            const path = url.pathname.slice("/techniview/api".length);
            if (path === "/problems/11/start") return request.respond({ status: 204 });
            return request.respond({
                status: fixtures[path] ? 200 : 404,
                contentType: "application/json",
                body: JSON.stringify(fixtures[path] ?? {}),
            });
        });
        await page.goto(origin + "/techniview/student/problems/11");
        await page.waitForSelector(".monaco-editor .view-lines", { visible: true });
        await page.click(".monaco-editor .view-lines");
        await page.keyboard.sendCharacter(source);
        const [posted] = await Promise.all([
            page.waitForRequest(
                (request) =>
                    request.method() === "POST" &&
                    new URL(request.url()).pathname === "/techniview/api/submissions",
            ),
            page.locator("::-p-text(Submit for grading)").click(),
        ]);
        const body = JSON.parse(posted.postData());
        assert.equal(body.problem_id, 11);
        assert.equal(body.source_code, source);
        assert.deepEqual(requests, []);
    },
);
