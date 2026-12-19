"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const courses = [
  {
    category: "Saha Güvenliği",
    duration: "45 dk",
    title: "Airsoft Temel Güvenlik",
    description:
      "Gözlük, şarjör, koruma ve sahada uyulması gereken temel kurallar.",
    image: "/images/safety.jpg",
    imageAlt: "Güvenlik ekipmanı",
    tag: "Zorunlu Eğitim",
    featured: true,
  },
  {
    category: "Taktik",
    duration: "30 dk",
    title: "Temel Takım Hareketleri",
    description:
      "İletişim, formasyon ve görev paylaşımıyla sahada koordinasyon.",
    image: "/images/team.jpg",
    imageAlt: "Takım çalışması",
    tag: "Takım",
    featured: false,
  },
  {
    category: "Ekipman",
    duration: "25 dk",
    title: "Replicanı Nasıl Korursun?",
    description: "Temizlik, depolama ve düzenli bakım için pratik ipuçları.",
    image: "/images/maintenance.jpg",
    imageAlt: "Ekipman bakımı",
    tag: "Bakım",
    featured: false,
  },
];

const products = [
  {
    category: "tüfek",
    condition: "Çok İyi",
    image: "/images/rifle.jpg",
    imageAlt: "Siyah airsoft tüfek",
    title: "AEG Karabina Kit",
    location: "Ankara · 2 saat önce",
    price: "12.500 ₺",
  },
  {
    category: "giyim",
    condition: "Az Kullanılmış",
    image: "/images/shirt.jpg",
    imageAlt: "Taktik üniforma",
    title: "Taktik Combat Gömlek",
    location: "İstanbul · Dün",
    price: "1.850 ₺",
  },
  {
    category: "aksesuar",
    condition: "Sıfır Gibi",
    image: "/images/glasses.jpg",
    imageAlt: "Taktik gözlük",
    title: "Balistik Gözlük",
    location: "İzmir · 1 gün önce",
    price: "950 ₺",
  },
  {
    category: "tüfek",
    condition: "İyi",
    image: "/images/hpa.jpg",
    imageAlt: "Airsoft ekipmanı",
    title: "HPA Sistemli Replicator",
    location: "Bursa · 3 saat önce",
    price: "18.900 ₺",
  },
];

const categories = ["all", "tüfek", "giyim", "aksesuar"] as const;
type Category = (typeof categories)[number];
type ChatRole = "user" | "assistant";
type ChatMessage = { role: ChatRole; content: string };

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Merhaba! Güvenlik, ekipman veya airsoft hakkında sorunu sorabilirsin.",
    },
  ]);
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const messageFormRef = useRef<HTMLFormElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(""), 2600);
  };

  useEffect(() => {
    const sectionIds = ["top", "egitim", "pazar", "topluluk"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55%", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    chatMessagesRef.current?.scrollTo({
      top: chatMessagesRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chatMessages, chatLoading]);

  const toggleFavorite = (id: string) => {
    const isFavorite = !favorites[id];
    setFavorites((current) => ({ ...current, [id]: isFavorite }));
    showToast(isFavorite ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
  };

  const openMessageDialog = (product: string) => {
    setSelectedProduct(product);
    dialogRef.current?.showModal();
  };

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = formData.get("message");
    if (typeof message !== "string" || !message.trim()) return;

    dialogRef.current?.close();
    messageFormRef.current?.reset();
    showToast("Mesajınız güvenli iletişim kutusuna kaydedildi");
  };

  const submitSubscription = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    showToast("Topluluk haberlerine kayıt oldunuz");
  };

  const submitChat = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = chatInput.trim();
    if (!message || chatLoading) return;

    const nextMessages: ChatMessage[] = [
      ...chatMessages,
      { role: "user", content: message },
    ];
    setChatMessages(nextMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = (await response.json()) as {
        success: boolean;
        message: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Sohbet cevabı alınamadı.");
      }

      setChatMessages((current) => [
        ...current,
        { role: "assistant", content: data.message },
      ]);
    } catch (error) {
      setChatMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Şu anda sohbet botuna bağlanılamadı.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <>
      <header className="site-header" id="top">
        <div className="container nav-wrap">
          <a className="brand" href="#top" aria-label="CEVZÂ ana sayfa">
            <span className="brand-mark">Â</span>
            <span>
              <strong>CEVZÂ</strong>
              <small>AIRSOFT COMMUNITY</small>
            </span>
          </a>

          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav
            className={`main-nav${menuOpen ? " open" : ""}`}
            aria-label="Ana menü"
          >
            {[
              ["top", "Ana Sayfa"],
              ["egitim", "Eğitim"],
              ["pazar", "Pazar"],
              ["topluluk", "Topluluk"],
            ].map(([id, label]) => (
              <a
                className={activeSection === id ? "active" : ""}
                href={`#${id}`}
                key={id}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>

          <a className="nav-action" href="#pazar">
            İlan Ver
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-grid container">
            <div className="hero-content">
              <span className="eyebrow">
                <i /> Türkiye&apos;nin airsoft alanı
              </span>
              <h1>
                Oyununu
                <br />
                <span>yükselt.</span>
              </h1>
              <p>
                Güvenli, bilinçli ve ekip odaklı airsoft deneyimi için
                eğitimlere katıl, bilgiyi keşfet ve toplulukla güvenle ticaret
                yap.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#egitim">
                  Eğitimleri Keşfet <span>→</span>
                </a>
                <a className="btn btn-ghost" href="#pazar">
                  Pazara Göz At
                </a>
              </div>
              <div className="hero-stats">
                <div>
                  <strong>12K+</strong>
                  <span>Aktif Oyuncu</span>
                </div>
                <div>
                  <strong>48</strong>
                  <span>Eğitim İçeriği</span>
                </div>
                <div>
                  <strong>230+</strong>
                  <span>Günlük İlan</span>
                </div>
              </div>
            </div>

            <div className="hero-visual" aria-label="Airsoft sahası görseli">
              <div className="visual-frame">
                <img
                  src="/images/hero.jpg"
                  alt="Ormanlık bir ortamda taktik ekipmanlı oyuncular"
                />
                <div className="status-card">
                  <span className="live-dot" />
                  <div>
                    <small>CANLI ETKİNLİK</small>
                    <strong>İstanbul Operasyonu</strong>
                  </div>
                  <b>14 / 24</b>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="egitim">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Bilgi, sahadaki gücündür</span>
                <h2>Eğitim Merkezi</h2>
              </div>
              <a className="text-link" href="#egitim">
                Tümünü Gör <span>→</span>
              </a>
            </div>

            <div className="course-grid">
              {courses.map((course) => (
                <article
                  className={`course-card${course.featured ? " featured" : ""}`}
                  key={course.title}
                >
                  <div className="course-image">
                    <span
                      className={`course-tag${course.featured ? "" : " dark"}`}
                    >
                      {course.tag}
                    </span>
                    <img src={course.image} alt={course.imageAlt} />
                    <button
                      className={`favorite${favorites[course.title] ? " active" : ""}`}
                      type="button"
                      aria-label={
                        favorites[course.title]
                          ? "Favorilerden çıkar"
                          : "Favorilere ekle"
                      }
                      aria-pressed={Boolean(favorites[course.title])}
                      onClick={() => toggleFavorite(course.title)}
                    >
                      {favorites[course.title] ? "♥" : "♡"}
                    </button>
                  </div>
                  <div className="course-body">
                    <div className="meta">
                      <span>{course.category}</span>
                      <span>{course.duration}</span>
                    </div>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <a
                      href="#egitim"
                      className="card-link"
                      onClick={(event) => {
                        event.preventDefault();
                        showToast(`${course.title} eğitimi yakında başlıyor`);
                      }}
                    >
                      Eğitime Başla <span>→</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section market-section" id="pazar">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Güvenli alışveriş</span>
                <h2>İkinci El Pazar</h2>
              </div>
              <div className="market-controls" aria-label="İlan kategorileri">
                {categories.map((category) => (
                  <button
                    className={`filter${activeCategory === category ? " active" : ""}`}
                    type="button"
                    key={category}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category === "all" ? "Tümü" : category}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-grid">
              {products
                .filter(
                  (product) =>
                    activeCategory === "all" ||
                    product.category === activeCategory,
                )
                .map((product) => (
                  <article className="product-card" key={product.title}>
                    <div className="product-image">
                      <span className="condition">{product.condition}</span>
                      <img src={product.image} alt={product.imageAlt} />
                      <button
                        className={`favorite${favorites[product.title] ? " active" : ""}`}
                        type="button"
                        aria-label={
                          favorites[product.title]
                            ? "Favorilerden çıkar"
                            : "Favorilere ekle"
                        }
                        aria-pressed={Boolean(favorites[product.title])}
                        onClick={() => toggleFavorite(product.title)}
                      >
                        {favorites[product.title] ? "♥" : "♡"}
                      </button>
                    </div>
                    <div className="product-body">
                      <h3>{product.title}</h3>
                      <p>{product.location}</p>
                      <div className="price-row">
                        <strong>{product.price}</strong>
                        <button
                          className="message-btn"
                          type="button"
                          onClick={() => openMessageDialog(product.title)}
                        >
                          Mesaj
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </div>
        </section>

        <section className="community" id="topluluk">
          <div className="container community-inner">
            <div>
              <span className="eyebrow">Topluluğa katıl</span>
              <h2>Birlikte daha güçlüyüz.</h2>
              <p>
                Yerel etkinlikleri kaçırma, yeni ekip arkadaşları bul ve
                deneyimini paylaş.
              </p>
            </div>
            <form className="subscribe-form" onSubmit={submitSubscription}>
              <label className="sr-only" htmlFor="email">
                E-posta adresi
              </label>
              <input
                id="email"
                type="email"
                placeholder="E-posta adresin"
                required
              />
              <button type="submit">Beni Haberdar Et</button>
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#top">
              <span className="brand-mark">Â</span>
              <span>
                <strong>CEVZÂ</strong>
                <small>AIRSOFT COMMUNITY</small>
              </span>
            </a>
            <p>Güvenli oyun, doğru bilgi ve güçlü topluluk için.</p>
          </div>
          <div>
            <h3>Keşfet</h3>
            <a href="#egitim">Eğitimler</a>
            <a href="#pazar">İlanlar</a>
            <a href="#topluluk">Etkinlikler</a>
          </div>
          <div>
            <h3>Destek</h3>
            <a href="#top">Yardım Merkezi</a>
            <a href="#top">Güvenlik Kuralları</a>
            <a href="#top">İletişim</a>
          </div>
          <div>
            <h3>Bizi Takip Et</h3>
            <div className="socials">
              <a href="#" aria-label="Instagram">
                IG
              </a>
              <a href="#" aria-label="YouTube">
                YT
              </a>
              <a href="#" aria-label="Discord">
                DC
              </a>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 CEVZÂ Community</span>
          <span>
            <a href="#">Gizlilik</a> · <a href="#">Kullanım Şartları</a>
          </span>
        </div>
      </footer>

      <div className={`toast${toastMessage ? " show" : ""}`} role="status" aria-live="polite">
        {toastMessage}
      </div>

      <aside className={`chat-widget${chatOpen ? " open" : ""}`} aria-label="CEVZÂ kitaplık sohbet botu">
        {chatOpen && (
          <div className="chat-panel">
            <header className="chat-header">
              <div>
                <span className="chat-status" />
                <strong>CEVZÂ Kitaplık</strong>
              </div>
              <button
                type="button"
                aria-label="Sohbeti kapat"
                onClick={() => setChatOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="chat-messages" ref={chatMessagesRef} aria-live="polite">
              {chatMessages.map((message, index) => (
                <div
                  className={`chat-message ${message.role}`}
                  key={`${message.role}-${index}`}
                >
                  {message.content}
                </div>
              ))}
              {chatLoading && (
                <div className="chat-message assistant chat-loading">
                  <span />
                  <span />
                  <span />
                </div>
              )}
            </div>
            <form className="chat-form" onSubmit={submitChat}>
              <label className="sr-only" htmlFor="chat-message">
                Sohbet mesajı
              </label>
              <input
                id="chat-message"
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder="Sorunu yaz..."
                maxLength={1000}
                disabled={chatLoading}
              />
              <button type="submit" disabled={chatLoading || !chatInput.trim()}>
                Gönder
              </button>
            </form>
          </div>
        )}
        <button
          className="chat-launcher"
          type="button"
          aria-label={chatOpen ? "Sohbeti kapat" : "Kitaplık sohbet botunu aç"}
          aria-expanded={chatOpen}
          onClick={() => setChatOpen((open) => !open)}
        >
          <span>?</span>
        </button>
      </aside>

      <dialog
        className="contact-dialog"
        ref={dialogRef}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <button
          className="dialog-close"
          type="button"
          aria-label="Kapat"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
        <span className="eyebrow">Güvenli iletişim</span>
        <h2>{selectedProduct} ilanına mesaj gönder</h2>
        <form ref={messageFormRef} onSubmit={submitMessage}>
          <label htmlFor="message">Mesajın</label>
          <textarea
            id="message"
            name="message"
            placeholder="Merhaba, ilan hakkında..."
            required
          />
          <button className="btn btn-primary" type="submit">
            Mesajı Gönder
          </button>
        </form>
      </dialog>
    </>
  );
}
