// Client side of enquiry delivery: sends to /api/submit and keeps unsent enquiries
// in the browser so a dropped connection does not lose them.

export type Enquiry = {
  type: "contact" | "application";
  name: string;
  phone: string;
  email: string;
  programme: string;
  studyOption: string;
  preferredContact: string;
  message: string;
  attachments: string;
};

const QUEUE_KEY = "nyamururo-pending-enquiries";
const FORMSUBMIT_URL = "https://formsubmit.co/ajax/nyamurorovtc2025@gmail.com";

// Thrown when the enquiry should be retried later (no connection or server error).
export class RetryableError extends Error {}

function readQueue(): Enquiry[] {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeQueue(queue: Enquiry[]) {
  try {
    if (queue.length === 0) localStorage.removeItem(QUEUE_KEY);
    else localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Storage full or disabled: nothing more we can do on this device.
  }
}

export async function postEnquiry(enquiry: Enquiry): Promise<void> {
  let res: Response;
  try {
    res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    });
  } catch {
    throw new RetryableError("network");
  }
  // 404 means the function is not deployed here (e.g. local dev or a preview host).
  if (res.status >= 500 || res.status === 404) throw new RetryableError("server");
  if (!res.ok) {
    // Validation or other permanent problem: do not retry.
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Submission rejected");
  }
}

export function queueEnquiry(enquiry: Enquiry) {
  writeQueue([...readQueue(), enquiry]);
}

let flushing = false;

// Retries queued enquiries. Returns how many were delivered.
export async function flushQueue(): Promise<number> {
  if (flushing || readQueue().length === 0) return 0;
  flushing = true;
  let sent = 0;
  try {
    const remaining: Enquiry[] = [];
    for (const enquiry of readQueue()) {
      try {
        await postEnquiry(enquiry);
        sent++;
      } catch (err) {
        if (err instanceof RetryableError) remaining.push(enquiry);
        // Permanent failures are dropped so they do not block the queue.
      }
    }
    writeQueue(remaining);
  } finally {
    flushing = false;
  }
  return sent;
}

// Used when /api/submit cannot be reached: sends the enquiry (and any files)
// straight to FormSubmit from the browser, as the site did before.
export async function sendDirect(enquiry: Enquiry, subject: string, files: File[]): Promise<void> {
  const payload = new FormData();
  payload.append("name", enquiry.name);
  payload.append("phone", enquiry.phone);
  payload.append("email", enquiry.email || "Not provided");
  payload.append("programme", enquiry.programme);
  payload.append("study_option", enquiry.studyOption);
  payload.append("preferred_contact_method", enquiry.preferredContact);
  if (enquiry.type === "contact") payload.append("message", enquiry.message);
  files.forEach((file) => payload.append("attachment", file));
  payload.append("_subject", subject);
  payload.append("_template", "table");
  payload.append("_captcha", "false");
  const res = await fetch(FORMSUBMIT_URL, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: payload,
  });
  if (!res.ok) throw new Error("FormSubmit rejected the submission");
}

// Attachments are sent straight to FormSubmit, since they can exceed the
// request size limit of a Vercel function.
export async function sendAttachments(files: File[], subject: string, name: string): Promise<void> {
  const payload = new FormData();
  payload.append("name", name);
  payload.append("_subject", subject);
  payload.append("_captcha", "false");
  files.forEach((file) => payload.append("attachment", file));
  const res = await fetch(FORMSUBMIT_URL, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: payload,
  });
  if (!res.ok) throw new Error("Attachment upload failed");
}
