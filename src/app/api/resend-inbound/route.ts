import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const DEFAULT_FORWARD_TO = "joelakinlosotu@gmail.com";
const DEFAULT_FORWARD_FROM = "hello@joelakinlosotu.xyz";

export async function POST(request: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;

  if (!apiKey || !webhookSecret) {
    console.error("Resend inbound misconfigured: missing RESEND_API_KEY or RESEND_WEBHOOK_SECRET");
    return NextResponse.json(
      { error: "Webhook handler is not configured" },
      { status: 500 }
    );
  }

  const svixId = request.headers.get("svix-id");
  const svixTimestamp = request.headers.get("svix-timestamp");
  const svixSignature = request.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json(
      { error: "Missing webhook signature headers" },
      { status: 400 }
    );
  }

  const payload = await request.text();
  const resend = new Resend(apiKey);

  let event;
  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: svixId,
        timestamp: svixTimestamp,
        signature: svixSignature,
      },
      webhookSecret,
    });
  } catch (err) {
    console.error("Resend webhook verification failed:", err);
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (event.type !== "email.received") {
    return NextResponse.json({ received: true, ignored: event.type }, { status: 200 });
  }

  const forwardTo = process.env.RESEND_FORWARD_TO || DEFAULT_FORWARD_TO;
  const forwardFrom = process.env.RESEND_FORWARD_FROM || DEFAULT_FORWARD_FROM;
  const sender = (event.data.from || "").toLowerCase();

  if (sender.includes(forwardFrom.toLowerCase())) {
    return NextResponse.json(
      { received: true, skipped: "self_loop" },
      { status: 200 }
    );
  }

  const { data, error } = await resend.emails.receiving.forward({
    emailId: event.data.email_id,
    to: forwardTo,
    from: forwardFrom,
  });

  if (error) {
    console.error("Resend forward error:", error);
    return NextResponse.json(
      { error: "Failed to forward email" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { received: true, forwardedId: data?.id ?? null },
    { status: 200 }
  );
}
