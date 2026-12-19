import { NextResponse } from "next/server";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Geçersiz JSON formatı." },
      { status: 400 },
    );
  }

  const payload = isRecord(body) ? body : {};
  const fields = {
    name: payload.name,
    email: payload.email,
    message: payload.message,
  };
  const missingFields = Object.entries(fields)
    .filter(([, value]) => !isNonEmptyString(value))
    .map(([field]) => field);

  if (
    !isNonEmptyString(fields.name) ||
    !isNonEmptyString(fields.email) ||
    !isNonEmptyString(fields.message)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "name, email ve message alanları zorunludur ve boş olamaz.",
        missingFields,
      },
      { status: 400 },
    );
  }

  const data = {
    name: fields.name,
    email: fields.email,
    message: fields.message,
  };

  console.log("Webhook verisi alındı:", data);

  return NextResponse.json({
    success: true,
    message: "Webhook verisi başarıyla alındı.",
    data,
  });
}
