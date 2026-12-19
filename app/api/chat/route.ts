import { NextResponse } from "next/server";

type ChatRole = "system" | "user" | "assistant";

type ChatMessage = {
  role: ChatRole;
  content: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!isRecord(value)) return false;
  return (
    (value.role === "user" || value.role === "assistant") &&
    typeof value.content === "string" &&
    value.content.trim().length > 0
  );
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

  if (!isRecord(body) || !Array.isArray(body.messages)) {
    return NextResponse.json(
      { success: false, message: "messages alanı zorunludur." },
      { status: 400 },
    );
  }

  const conversation = body.messages
    .filter(isChatMessage)
    .slice(-20);

  if (conversation.length === 0) {
    return NextResponse.json(
      { success: false, message: "Gönderilecek bir mesaj bulunamadı." },
      { status: 400 },
    );
  }

  const ollamaUrl =
    process.env.OLLAMA_URL?.replace(/\/$/, "") ?? "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL ?? "qwen3.5:4b";

  const systemMessage: ChatMessage = {
    role: "system",
    content:
      "Sen CEVZÂ Airsoft Topluluğu'nun yardımcısısın. Airsoft güvenliği, ekipman bakımı, saha kuralları, taktikler ve ikinci el ekipman konusunda kısa, anlaşılır ve pratik Türkçe cevaplar ver. Gerçek silah talimatı vermek yerine güvenli oyun odaklı ol. Güvenliğini teşvik et, riskli veya hukuka aykırı talimatlara destek verme.",
  };

  try {
    const ollamaResponse = await fetch(`${ollamaUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [systemMessage, ...conversation],
        stream: false,
        think: false,
        options: { temperature: 0.7 },
      }),
      signal: AbortSignal.timeout(120_000),
    });

    const responseText = await ollamaResponse.text();
    let responseData: unknown;

    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { error: responseText };
    }

    if (!ollamaResponse.ok) {
      const errorMessage =
        isRecord(responseData) && typeof responseData.error === "string"
          ? responseData.error
          : `Ollama HTTP ${ollamaResponse.status}`;
      return NextResponse.json(
        { success: false, message: errorMessage },
        { status: 502 },
      );
    }

    if (
      isRecord(responseData) &&
      isRecord(responseData.message) &&
      typeof responseData.message.content === "string"
    ) {
      return NextResponse.json({
        success: true,
        message: responseData.message.content,
        model,
      });
    }

    return NextResponse.json(
      { success: false, message: "Ollama'dan geçerli bir sohbet cevabı alınamadı." },
      { status: 502 },
    );
  } catch (error) {
    console.error("Ollama chat bağlantı hatası:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          "Ollama çalışmıyor veya bağlanılamıyor. http://localhost:11434 adresini kontrol edin.",
      },
      { status: 502 },
    );
  }
}
