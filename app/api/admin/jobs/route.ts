import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getJobs, addJob, validateNewJobPayload } from "@/lib/jobs";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

export async function GET() {
    const session = await getSession();

    if (!session || session.email !== "hr@navagathatech.com") {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const jobs = await getJobs();
        return NextResponse.json(jobs);
    } catch {
        return NextResponse.json({ message: "Failed to load jobs" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    if (!sameOriginRequest(req)) return csrfResponse();
    const session = await getSession();

    if (!session || session.email !== "hr@navagathatech.com") {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
    }

    let validatedJob;
    try {
        validatedJob = validateNewJobPayload(body);
    } catch (error) {
        return NextResponse.json(
            { message: error instanceof Error ? error.message : "Invalid job payload" },
            { status: 400 }
        );
    }

    try {
        const newJob = await addJob(validatedJob);
        return NextResponse.json(newJob);
    } catch {
        return NextResponse.json({ message: "Failed to create job" }, { status: 500 });
    }
}
