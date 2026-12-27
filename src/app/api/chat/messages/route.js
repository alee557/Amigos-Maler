import { NextResponse } from "next/server";
import {
  CHAT_VISITOR_COOKIE,
  PROJECTS_CHAT_VISITOR_COOKIE,
  addVisitorMessage,
  createChatVisitorToken,
  getAssistantContext,
  getVisitorMessages,
  saveAssistantReply
} from "@/lib/chatStore";
import { generateChatReply } from "@/lib/chatAssistant";
import { getAccountContext, getAccountIntent, redactLookupInput } from "@/lib/chatAccount";
import { SESSION_COOKIE, verifyCustomerSession } from "@/lib/session";
import { enforceRateLimit, rateLimitResponse, requestClientKey } from "@/lib/rateLimit";

export const runtime = "nodejs";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 90;

function getChannel(request) {
  return request.nextUrl.searchParams.get("channel") === "PROJECTS" ? "PROJECTS" : "MAIN";
}

function getCookieName(channel) {
  return channel === "PROJECTS" ? PROJECTS_CHAT_VISITOR_COOKIE : CHAT_VISITOR_COOKIE;
}

function setVisitorCookie(response, visitorToken, cookieName) {
  response.cookies.set({
    name: cookieName,
    value: visitorToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE
  });
}

export async function GET(request) {
  const channel = getChannel(request);
  const cookieName = getCookieName(channel);
  let visitorToken = request.cookies.get(cookieName)?.value;

  if (!visitorToken) {
    visitorToken = createChatVisitorToken();
    const response = NextResponse.json({ messages: [] });

    setVisitorCookie(response, visitorToken, cookieName);

    return response;
  }

  const { messages } = await getVisitorMessages(visitorToken, channel);
  const response = NextResponse.json({ messages });

  setVisitorCookie(response, visitorToken, cookieName);

  return response;
}

export async function POST(request) {
  const channel = getChannel(request);
  const cookieName = getCookieName(channel);
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Valid JSON is required." }, { status: 400 });
  const assistantEnabled = channel === "MAIN" && process.env.NEXT_PUBLIC_LIVE_CHAT_ENABLED === "true";
  const accountIntent = assistantEnabled && typeof body.message === "string" && body.message.length <= 1200
    ? getAccountIntent(body.message)
    : null;
  if (accountIntent) {
    if (!process.env.OPENAI_API_KEY?.trim()) {
      return NextResponse.json({ error: "Status lookup is temporarily unavailable." }, { status: 503 });
    }
    try {
      const limit = await enforceRateLimit({
        scope: "chat-account-lookup", key: requestClientKey(request), limit: 8, windowSeconds: 300
      });
      if (!limit.allowed) return rateLimitResponse(NextResponse, limit);
      const session = await verifyCustomerSession(request.cookies.get(SESSION_COOKIE)?.value);
      const account = await getAccountContext(accountIntent, session?.role === "customer" ? session.email : null);
      const reply = await generateChatReply([{ senderType: "VISITOR", body: redactLookupInput(body.message) }], account);
      if (!reply) throw new Error("Empty assistant response");
      return NextResponse.json({ privateReply: reply }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      console.warn("Amigos account lookup unavailable:", error.message);
      return NextResponse.json({ error: "Status lookup is temporarily unavailable." }, { status: 503 });
    }
  }

  const result = await addVisitorMessage(request.cookies.get(cookieName)?.value, body.message, channel);

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  if (assistantEnabled && process.env.OPENAI_API_KEY?.trim()) {
    try {
      const history = await getAssistantContext(result.conversation.id);
      if (history.length) {
        const limit = await enforceRateLimit({
          scope: "chat-assistant",
          key: requestClientKey(request),
          limit: 12,
          windowSeconds: 300
        });
        if (limit.allowed) {
          const reply = await generateChatReply(history);
          if (reply) await saveAssistantReply(result.conversation.id, result.message.id, reply);
        }
      }
    } catch (error) {
      console.warn("Amigos AI reply unavailable:", error.message);
    }
  }

  const response = NextResponse.json({ ok: true, message: result.message });

  setVisitorCookie(response, result.visitorToken, cookieName);

  return response;
}
