import { NextResponse } from "next/server";

// FormSubmit endpoint for the mailbox. The hashed string stands in for the
// address, so the raw email does not live in the code.
const ENDPOINT = "https://formsubmit.co/ajax/3c35ad3ae59e8cc9bac2ba47a1500d8b";

type Body = {
  fullName?: unknown;
  email?: unknown;
  targetCountry?: unknown;
  service?: unknown;
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const fullName = text(body.fullName);
  const email = text(body.email);
  const targetCountry = text(body.targetCountry);
  const service = text(body.service);

  if (!fullName || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // FormSubmit refuses requests that do not come from a web page, so pass
  // the site address of the request through to it.
  const site = request.headers.get("origin") ?? request.headers.get("referer");

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(site
          ? { Origin: site, Referer: `${site.replace(/\/$/, "")}/contact` }
          : {}),
      },
      body: JSON.stringify({
        _subject: `Website enquiry from ${fullName}`,
        _template: "table",
        _captcha: "false",
        _replyto: email,
        "Full name": fullName,
        "Corporate email": email,
        "Target destination market": targetCountry,
        "Service scope": service,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ ok: false }, { status: 502 });
    }

    // FormSubmit reports an unconfirmed inbox with a 200 and success: false.
    const result = (await res.json().catch(() => null)) as {
      success?: string | boolean;
    } | null;
    if (result && (result.success === false || result.success === "false")) {
      return NextResponse.json({ ok: false }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
