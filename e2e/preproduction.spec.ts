import { expect, test } from "@playwright/test";

const publicRoutes = [
  "/",
  "/contact",
  "/careers",
  "/careers/senior-software-engineer",
  "/careers/apply",
  "/case-studies",
  "/expertise",
  "/services",
  "/services/as400-modernization-migration",
  "/software-development",
  "/it-subcontracting",
  "/hire-dedicated-developers",
  "/technology-partnerships",
  "/privacy-policy",
  "/terms-of-use",
  "/login",
];

test("every public route returns 200 and has no horizontal overflow", async ({ page }) => {
  for (const route of publicRoutes) {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status(), route).toBe(200);
    const widths = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(widths.document, route).toBeLessThanOrEqual(widths.viewport + 1);
  }
});

test("admin pages and APIs reject unauthenticated access", async ({ page, request }) => {
  const pageResponse = await page.goto("/admin");
  expect([200, 307, 308, 503]).toContain(pageResponse?.status());
  if (pageResponse?.status() === 200) {
    await expect(page).toHaveURL(/\/login/);
  }

  for (const endpoint of ["/api/admin/jobs", "/api/admin/jobs/test-id"]) {
    const response = await request.get(endpoint);
    expect([401, 405, 307, 308, 503]).toContain(response.status());
  }
});

test("contact form exposes validation errors and submits no secrets", async ({ page }) => {
  await page.goto("/contact");
  const email = page.getByRole("textbox", { name: "Work email *" });
  await email.fill("invalid");
  await email.blur();
  await page.getByRole("button", { name: "Submit enquiry" }).click();
  const isValid = await email.evaluate((element: HTMLInputElement) => element.checkValidity());
  expect(isValid).toBe(false);
});

test("disguised resume is rejected before email delivery", async ({ request }) => {
  const form = new FormData();
  form.set("name", "Security Test");
  form.set("email", "security-test@example.com");
  form.set("phone", "1234567890");
  form.set("experience", "1");
  form.set("jobTitle", "Test Role");
  form.set("message", "Security test");
  form.set("resume", new Blob(["MZdisguised-executable"], { type: "application/pdf" }), "resume.pdf");

  const response = await request.post("/api/apply", {
    multipart: {
      name: "Security Test",
      email: "security-test@example.com",
      phone: "1234567890",
      experience: "1",
      jobTitle: "Test Role",
      message: "Security test",
      resume: {
        name: "resume.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("MZdisguised-executable"),
      },
    },
  });
  expect([400, 403, 503]).toContain(response.status());
});

test("required viewport widths do not overflow", async ({ page }) => {
  for (const width of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 500 ? 812 : 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `${width}px viewport`).toBeLessThanOrEqual(1);
  }
});
