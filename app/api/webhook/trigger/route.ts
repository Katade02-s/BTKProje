import { NextResponse } from "next/server";

export async function GET() {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      {
        success: false,
        message: "N8N_WEBHOOK_URL .env dosyasında tanımlanmamış.",
      },
      { status: 500 },
    );
  }

  const payload = {
    event: "new_order",
    orderId: "ORD-1001",
    customer: "Ahmet Yılmaz",
    amount: 1500,
  };

  try {
    const n8nResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const responseText = await n8nResponse.text();
    let responseData: unknown = responseText || {};

    if (responseText) {
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = responseText;
      }
    }

    if (!n8nResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message: `n8n workflow isteği başarısız oldu (HTTP ${n8nResponse.status}).`,
          n8nResponse: responseData,
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "n8n workflow başarıyla tetiklendi.",
      n8nResponse: responseData,
    });
  } catch (error) {
    console.error("n8n webhook bağlantı hatası:", error);
    return NextResponse.json(
      {
        success: false,
        message: "n8n webhook'una bağlanılamadı.",
      },
      { status: 502 },
    );
  }
}
