import fs from 'fs/promises';
import path from 'path';

export interface Job {
    id: string;
    slug: string;
    title: string;
    department: string;
    location: string;
    type: string;
    description: string;
    overview: string;
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
}

const jobsFilePath = path.join(process.cwd(), 'data', 'jobs.json');

export async function getJobs(): Promise<Job[]> {
    const data = await fs.readFile(jobsFilePath, 'utf8');
    return JSON.parse(data);
}

export async function getJobBySlug(slug: string): Promise<Job | undefined> {
    const jobs = await getJobs();
    return jobs.find(j => j.slug === slug);
}

export async function saveJobs(jobs: Job[]): Promise<void> {
    await fs.writeFile(jobsFilePath, JSON.stringify(jobs, null, 2), 'utf8');
}

export async function addJob(job: Omit<Job, 'id'>): Promise<Job> {
    const jobs = await getJobs();
    const newJob = { ...job, id: Date.now().toString() };
    jobs.push(newJob);
    await saveJobs(jobs);
    return newJob;
}

export async function updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const jobs = await getJobs();
    const index = jobs.findIndex(j => j.id === id);
    if (index === -1) return undefined;

    jobs[index] = { ...jobs[index], ...updates };
    await saveJobs(jobs);
    return jobs[index];
}

export async function deleteJob(id: string): Promise<boolean> {
    const jobs = await getJobs();
    const initialLength = jobs.length;
    const filteredJobs = jobs.filter(j => j.id !== id);
    if (filteredJobs.length === initialLength) return false;

    await saveJobs(filteredJobs);
    return true;
}

export function slugifyJobTitle(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 120) || "job-opening";
}

function sanitizeStringField(value: unknown, label: string, maxLength: number): string {
    if (typeof value !== "string") throw new Error(`${label} must be a string.`);
    const cleaned = value.replace(/[\0\x01-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim();
    if (!cleaned) throw new Error(`${label} is required.`);
    if (cleaned.length > maxLength) throw new Error(`${label} is too long.`);
    return cleaned;
}

function sanitizeStringList(value: unknown, label: string): string[] {
    if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
        throw new Error(`${label} must contain 1 to 50 items.`);
    }
    return value.map((item) => sanitizeStringField(item, label, 500));
}

export function validateNewJobPayload(body: unknown): Omit<Job, "id"> {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new Error("Invalid job payload.");
    }
    const raw = body as Record<string, unknown>;
    const title = sanitizeStringField(raw.title, "Title", 160);
    return {
        title,
        slug: slugifyJobTitle(title),
        department: sanitizeStringField(raw.department, "Department", 100),
        location: sanitizeStringField(raw.location, "Location", 120),
        type: sanitizeStringField(raw.type, "Type", 60),
        description: sanitizeStringField(raw.description, "Description", 1000),
        overview: sanitizeStringField(raw.overview, "Overview", 5000),
        responsibilities: sanitizeStringList(raw.responsibilities, "Responsibilities"),
        requirements: sanitizeStringList(raw.requirements, "Requirements"),
        benefits: sanitizeStringList(raw.benefits, "Benefits"),
    };
}

export function validateJobUpdatePayload(body: unknown): Partial<Omit<Job, "id">> {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new Error("Invalid job payload.");
    }
    const raw = body as Record<string, unknown>;
    const updates: Partial<Omit<Job, "id">> = {};
    if (raw.title !== undefined) {
        updates.title = sanitizeStringField(raw.title, "Title", 160);
        updates.slug = slugifyJobTitle(updates.title);
    }
    if (raw.department !== undefined) updates.department = sanitizeStringField(raw.department, "Department", 100);
    if (raw.location !== undefined) updates.location = sanitizeStringField(raw.location, "Location", 120);
    if (raw.type !== undefined) updates.type = sanitizeStringField(raw.type, "Type", 60);
    if (raw.description !== undefined) updates.description = sanitizeStringField(raw.description, "Description", 1000);
    if (raw.overview !== undefined) updates.overview = sanitizeStringField(raw.overview, "Overview", 5000);
    if (raw.responsibilities !== undefined) updates.responsibilities = sanitizeStringList(raw.responsibilities, "Responsibilities");
    if (raw.requirements !== undefined) updates.requirements = sanitizeStringList(raw.requirements, "Requirements");
    if (raw.benefits !== undefined) updates.benefits = sanitizeStringList(raw.benefits, "Benefits");
    return updates;
}
