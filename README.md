# AEGIS Airsoft Community

AEGIS, Next.js App Router, React ve TypeScript ile geliştirilmiştir. Arayüzün stilleri `style.css` dosyasında; webhook API'leri Next.js Route Handler'larında bulunur.

## Gereksinimler

- Node.js 20.9 veya üzeri
- npm

## Kurulum ve çalıştırma

Proje kök dizininde:

```bash
npm install
npm run dev
```

Uygulama `http://localhost:3000` adresinde çalışır. Üretim derlemesi için `npm run build`, derlemeyi başlatmak için `npm start`, TypeScript kontrolü için `npm run typecheck` kullanın.

## Webhook API'leri

### `POST /api/webhook/receive`

`name`, `email` ve `message` alanlarında boş olmayan metinler içeren JSON bekler. İstek alanları eksikse veya geçersiz JSON gönderilirse `400` yanıtı verir.

### `GET /api/webhook/trigger`

n8n workflow'unu tetikler. Önce `.env.example` dosyasını `.env` olarak kopyalayın ve `N8N_WEBHOOK_URL` değerini kendi n8n webhook adresinizle değiştirin. n8n erişim veya yanıt hatalarında endpoint `502` döndürür.
