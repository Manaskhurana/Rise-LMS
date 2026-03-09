import { auth } from "@/lib/auth";
import ip from "@arcjet/ip";
import arcjet, {
  shield,
  detectBot,
  protectSignup,
  slidingWindow,
} from "@arcjet/next";
import { toNextJsHandler } from "better-auth/next-js";
import { NextRequest, NextResponse } from "next/server";

// 1. Initialize Arcjet client with characteristics defined
const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  // This tells Arcjet to expect a 'fingerprint' property in .protect() calls
  characteristics: ["fingerprint"], 
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({
      mode: "LIVE",
      allow: [], 
    }),
  ],
});

// 2. Define specialized options
const signupRule = protectSignup({
  email: {
    mode: "LIVE",
    deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
  },
  bots: {
    mode: "LIVE",
    allow: [],
  },
  rateLimit: {
    mode: "LIVE",
    interval: "2m",
    max: 5,
  },
});

async function getArcjetDecision(req: NextRequest) {
  const session = await auth.api.getSession({
    headers: req.headers,
  });

  // FIX 1: Use || instead of ?? so empty strings from ip(req) fall back to "127.0.0.1"
  const userId = session?.user?.id || ip(req) || "127.0.0.1";

  if (req.nextUrl.pathname.startsWith("/api/auth/sign-up")) {
    // FIX 2: Wrap json parsing in try/catch for requests that lack a JSON body
    try {
      const body = await req.clone().json();
      if (body && typeof body.email === "string") {
        // Use withRule to combine the global client with the signup check
        return await aj.withRule(signupRule).protect(req, { 
          email: body.email, 
          fingerprint: userId 
        });
      }
    } catch (e) {
      // Silently ignore JSON parse errors during OAuth steps that don't send a body
    }
  }
  
  return await aj.protect(req, { fingerprint: userId });
}

const authHandlers = toNextJsHandler(auth.handler);
export const { GET } = authHandlers;

export const POST = async (req: NextRequest) => {
  const decision = await getArcjetDecision(req);

  console.log("Arcjet Decision:", decision.conclusion);

  if (decision.isDenied()) {
    if (decision.reason.isRateLimit()) {
      return new NextResponse(null, { status: 429 });
    }

    if (decision.reason.isEmail()) {
      let message = "Invalid email.";
      // Use emailTypes (plural) as per the latest SDK
      const emailTypes = decision.reason.emailTypes;

      if (emailTypes.includes("INVALID")) {
        message = "Email address format is invalid. Is there a typo?";
      } else if (emailTypes.includes("DISPOSABLE")) {
        message = "We do not allow disposable email addresses.";
      } else if (emailTypes.includes("NO_MX_RECORDS")) {
        message = "Your email domain does not have an MX record. Is there a typo?";
      }
      
      return NextResponse.json({ message }, { status: 400 });
    }

    return new NextResponse("Forbidden", { status: 403 });
  }

  return authHandlers.POST(req);
};