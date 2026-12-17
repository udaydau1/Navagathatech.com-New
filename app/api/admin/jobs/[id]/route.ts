import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateJob, deleteJob, validateJobUpdatePayload } from "@/lib/jobs";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

const JOB_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!sameOriginRequest(req)) return csrfResponse();
    const session = await getSession();
    const { id } = await params;

    if (!session || session.email !== "hr@navagathatech.com") {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!JOB_ID_RE.test(id)) {
        return NextResponse.json({ message: "Invalid job ID" }, { status: 400 });
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
    }

    let updates;
    try {
        updates = validateJobUpdatePayload(body);
    } catch (error) {
        return NextResponse.json(
            { message: error instanceof Error ? error.message : "Invalid job payload" },
            { status: 400 }
        );
    }

    try {
        const updated = await updateJob(id, updates);

        if (!updated) {
            return NextResponse.json({ message: "Job not found" }, { status: 404 });
        }

        return NextResponse.json(updated);
    } catch {
        return NextResponse.json({ message: "Failed to update job" }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!sameOriginRequest(req)) return csrfResponse();
    const session = await getSession();
    const { id } = await params;

    if (!session || session.email !== "hr@navagathatech.com") {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!JOB_ID_RE.test(id)) {
        return NextResponse.json({ message: "Invalid job ID" }, { status: 400 });
    }

    try {
        const success = await deleteJob(id);
        if (!success) {
            return NextResponse.json({ message: "Job not found" }, { status: 404 });
        }
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ message: "Failed to delete job" }, { status: 500 });
    }
}
