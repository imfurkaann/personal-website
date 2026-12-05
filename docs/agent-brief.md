# Ortak ajan brifingi (portföy sitesi, deckerj.com tarzı)

Proje: C:\Users\FurkanÇELİK\Desktop\projects\portfolio (Next.js 16 App Router, TypeScript strict, Tailwind v4, next-intl).
Hedef: Furkan Çelik'in kişisel sitesi. Tasarım dili, düzen, arka plan, animasyonlar ve akış deckerj.com'daki gibi olacak
(docs/research/deckerj-*.md dosyalarını OKU: düzen, tasarım değerleri, hareket, teknoloji). Kopyalanmayacaklar: metin, görsel, logo, marka. Görseller sonra kullanıcıdan gelecek: şimdilik yer tutucu kullan (CSS/SVG/canvas ile çizilmiş ya da düz tile) ve yerlerini `TODO(görsel)` yorumuyla işaretle.

## Önce oku
- CLAUDE.md ve AGENTS.md (Next.js sürümü farklı: gerekirse node_modules/next/dist/docs/ altına bak).
- Hazır temel (DEĞİŞTİRME, sadece kullan): src/app/globals.css (tokenlar, .wrap, .section, .pill, .reveal, .label, .h-xl/.h-lg), src/components/ui/{Pill,Reveal,LocaleSwitch}.tsx, src/lib/{useScrollProgress,useReducedMotion}.ts, src/content/profile.ts.
- Renkler: bg #fff, ink #141414, muted #6b6b66, grey #8c8c87, line #e8e8e4, tile #f2f2f0, brand #1f3dff. Yazı: Bricolage Grotesque (display, `font-display`), Inter (`font-sans`), JetBrains Mono (`font-mono`), Caveat (`font-hand`, el yazısı not). Tailwind sınıfları globals.css'teki @theme'den gelir (örn. `bg-tile`, `text-muted`, `font-display`).

## Kurallar
- Yalnızca KENDİ dosyalarına yaz (aşağıda listelenir). Başka dosyayı, globals.css'i, layout.tsx'i, page.tsx'i, package.json'ı değiştirme. Yeni bağımlılık ekleme (three, next-intl, react var).
- Bölümün özel CSS'i gerekirse `src/components/<alan>/<Ad>.module.css` içinde; renk/ölçü için `var(--brand)` gibi token değişkenleri kullan, rastgele hex yazma (tokenlarda olmayan tek bir renk gerekirse bileşenin CSS'ine değişken olarak tanımla).
- Varsayılan Server Component; `"use client"` yalnızca etkileşim/animasyon gereken en küçük bileşende. İstemci bileşenlerine çeviri metinleri prop olarak geçir.
- Metinler: `src/messages/tr/<bölüm>.json` ve `src/messages/en/<bölüm>.json` (ikisi birlikte, aynı anahtarlar), sunucuda `getTranslations("<bölüm>")`. Bileşene sabit metin yazma. Metinler birinci tekil kişiyle, kısa, somut; abartılı sıfat yok. Kişisel bilgi UYDURMA: yalnızca aşağıdaki CV bilgisi; eksik olan yere `TODO` koy.
- Erişilebilirlik: anlamsal HTML, klavye, görünür odak, WCAG AA kontrast, anlamlı `alt`/aria. Dekoratif öğeler `aria-hidden`. Mobil önce, 360px'te yatay kaydırma yok. Tüm sürekli animasyonlar `prefers-reduced-motion` açıkken kapanır (useReducedMotion ya da CSS). Kaydırma sahneleri `useScrollProgress` ile (`--p` CSS değişkeni, React durumu yok). rAF döngüleri ekran dışındayken durur.
- ESLint/TypeScript temiz olmalı. KENDİ başına `npm run build` ve `npm run dev` ÇALIŞTIRMA (diğer ajanlarla .next kilidi çakışır). Kontrol için: `npx tsc --noEmit` ve `npx eslint <dosyaların>`. Commit ve push yapma.
- Son yanıtın kısa olsun: hangi dosyaları yazdın, hangi `TODO`lar kaldı, 3-5 satır.

## CV bilgisi (tek doğru kaynak)
- Furkan Çelik. Şu an CloudSpark'ta Software and AI Engineer (başlangıç tarihi TODO). E-posta imfurkaann@gmail.com, GitHub github.com/imfurkaann. LinkedIn TODO. İstanbul saatini göstermek için konum TODO (şehir bilinmiyor; saat için Europe/Istanbul kullanılabilir ama şehir adı yazma).
- Hakkında: Matematik ve Bilgisayar Bilimleri geçmişi, güçlü teorik altyapı. Veri odaklı yazılım çözümleri; Python, makine öğrenmesi, büyük dil modelleri (LLM). Sağlık simülasyonundan imalata farklı alanlarda yapay zeka modelleri geliştirdi. Üniversitedeki Yapay Zeka Kulübü Başkanı (takım liderliği, süreç planlama, etkinlik organizasyonu). Konaklama sektörü için dördü LLM tabanlı yazılım çözümü geliştirdi, ikisi aktif kullanımda.
- Nevisoft, Data Scientist Intern, Aralık 2022 – Haziran 2023: Python, Pandas, NumPy, scikit-learn ile yeniden kullanılabilir makine öğrenmesi ve Ar-Ge iş akışları. Klinik hasta verisiyle böbrek hastalığı sınıflandırma modeli (eksik veri, aykırı değer, öznitelik seçimi; accuracy/precision/recall/F1). Fabrika sensörü zaman serisiyle üretim hatalarını mevcut süreçten yaklaşık dört saat önce tahmin eden model. Ameliyathane eğitim simülasyonundan 50.000+ basınç verisi: k-NN ile her hedef nokta için en ilişkili 30–50 nokta.
- CranioCatch, AI Developer, Haziran 2023 – Aralık 2023: Stable Diffusion + ControlNet (OpenPose, Canny, derinlik haritası) ile işaret dilleri için sentetik veri seti. Diş hekimleri için RAG sistemi (belge alımı, chunking, embedding, vektör indeksleme, anlamsal arama; JSON çıktıları ayıklayan veri hattı). Dil okulları için Llama tabanlı yerel çıkarım ve RAG (veri yerelde kalır, model yeniden eğitilmez).
- Eğitim: Eskişehir Osmangazi Üniversitesi, Matematik ve Bilgisayar Bilimleri (Lisans), Şubat 2026.
- Yetenekler: Python; SQL, MongoDB (temel); Pandas, NumPy, scikit-learn, EDA, özellik mühendisliği, denetimli öğrenme, zaman serisi tahmini, k-NN; Matplotlib, Seaborn; LLM, RAG, LangChain, Llama, prompt engineering, embedding, vektör arama; Stable Diffusion, ControlNet, OpenPose; Google Cloud Platform (temel); Git, Jupyter, VS Code, Claude Code, Codex, Colab. Türkçe anadil, İngilizce B1.

## Bölüm haritası (id'ler menüyle eşleşir)
Nav (sabit) · Hero `#home` · About `#about` · Experience `#experience` · Skills `#skills` · Ai `#ai` · Contact `#contact`. "Play" ve "Work/Projeler" bölümleri YOK.
