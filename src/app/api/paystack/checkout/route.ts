import { randomUUID } from "crypto";
import { getUserFromRequest } from "@/lib/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CheckoutPlanId = "builder" | "consultant";
type PricingMarket = "south_africa" | "international";
type SkillLevel = "beginner" | "intermediate" | "advanced";

type PaystackInitializeResponse = {
  status: boolean;
  message: string;
  data?: {
    authorization_url?: string;
    access_code?: string;
    reference?: string;
  };
};

const builderAmounts: Record<SkillLevel, number> = {
  beginner: 149,
  intermediate: 299,
  advanced: 449
};

const internationalBuilderAmounts: Record<SkillLevel, number> = {
  beginner: 9,
  intermediate: 19,
  advanced: 29
};

function getStringField(body: Record<string, unknown>, field: string) {
  return typeof body[field] === "string" ? body[field] : "";
}

function isCheckoutPlanId(value: string): value is CheckoutPlanId {
  return value === "builder" || value === "consultant";
}

function isSkillLevel(value: string): value is SkillLevel {
  return value === "beginner" || value === "intermediate" || value === "advanced";
}

function isPricingMarket(value: string): value is PricingMarket {
  return value === "south_africa" || value === "international";
}

function getBaseUrl(request: Request) {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;

  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  const origin = request.headers.get("origin");

  if (origin) {
    return origin.replace(/\/$/, "");
  }

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") || "https";

  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

function getCheckoutAmount(planId: CheckoutPlanId, skillLevel: SkillLevel, market: PricingMarket) {
  if (planId === "consultant") {
    return market === "international" ? 59 : 999;
  }

  if (market === "international") {
    return internationalBuilderAmounts[skillLevel];
  }

  return builderAmounts[skillLevel];
}

function getCurrency(market: PricingMarket) {
  if (market === "international") {
    return process.env.PAYSTACK_INTERNATIONAL_CURRENCY || "USD";
  }

  return process.env.PAYSTACK_CURRENCY || "ZAR";
}

function getPlanCode(planId: CheckoutPlanId, skillLevel: SkillLevel) {
  if (planId === "consultant") {
    return process.env.PAYSTACK_CONSULTANT_PLAN_CODE || "";
  }

  if (skillLevel === "beginner") {
    return process.env.PAYSTACK_BEGINNER_BUILDER_PLAN_CODE || process.env.PAYSTACK_BUILDER_PLAN_CODE || "";
  }

  if (skillLevel === "advanced") {
    return process.env.PAYSTACK_PRO_BUILDER_PLAN_CODE || process.env.PAYSTACK_BUILDER_PLAN_CODE || "";
  }

  return process.env.PAYSTACK_BUILDER_PLAN_CODE || "";
}

export async function POST(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    return Response.json(
      {
        error:
          "Paystack checkout is not enabled yet. Add PAYSTACK_SECRET_KEY in the hosting environment, or add a public Paystack payment URL for this plan."
      },
      { status: 503 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const rawPlanId = getStringField(record, "planId");
  const rawSkillLevel = getStringField(record, "skillLevel");
  const rawPricingMarket = getStringField(record, "pricingMarket");

  if (!isCheckoutPlanId(rawPlanId)) {
    return Response.json({ error: "Select a valid paid plan." }, { status: 400 });
  }

  const skillLevel = isSkillLevel(rawSkillLevel) ? rawSkillLevel : "beginner";
  const pricingMarket = isPricingMarket(rawPricingMarket)
    ? rawPricingMarket
    : "south_africa";
  const user = await getUserFromRequest(request);

  if (!user) {
    return Response.json(
      { error: "Create an account or sign in before checkout so payment can be attached to your workspace." },
      { status: 401 }
    );
  }

  const amount = getCheckoutAmount(rawPlanId, skillLevel, pricingMarket);
  const currency = getCurrency(pricingMarket);
  const planCode = getPlanCode(rawPlanId, skillLevel);
  const baseUrl = getBaseUrl(request);
  const reference = `iot-${rawPlanId}-${Date.now()}-${randomUUID().slice(0, 8)}`;
  const checkoutBody: Record<string, unknown> = {
    email: user.email,
    amount: String(amount * 100),
    currency,
    reference,
    callback_url: `${baseUrl}/?payment=paystack&plan=${rawPlanId}#pricing`,
    metadata: JSON.stringify({
      planId: rawPlanId,
      skillLevel,
      pricingMarket,
      userId: user.id,
      product: "iot-solution-studio"
    })
  };

  if (planCode) {
    checkoutBody.plan = planCode;
  }

  try {
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(checkoutBody)
    });
    const payload = (await response.json()) as PaystackInitializeResponse;
    const authorizationUrl = payload.data?.authorization_url;

    if (!response.ok || !payload.status || !authorizationUrl) {
      return Response.json(
        {
          error: payload.message || "Paystack did not return a checkout URL."
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    return Response.json({
      authorizationUrl,
      reference: payload.data?.reference || reference,
      accessCode: payload.data?.access_code || ""
    });
  } catch (error) {
    console.error("Paystack checkout initialization failed.", error);

    return Response.json(
      { error: "Paystack checkout is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
