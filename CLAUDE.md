# Kişisel portföy sitesi

Bir yazılımcının kişisel sitesi: kendini tanıtır, portföy projelerini gösterir, iletişim yolu verir. Ziyaretçi 10 saniyede kim olduğunu ve ne yaptığını anlamalıdır.

## Teknoloji

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- Varsayılan olarak Server Component; `"use client"` yalnızca etkileşim gereken en küçük bileşende
- İki dil: Türkçe ve İngilizce (`next-intl`; URL'de dil öneki yok; dil `NEXT_LOCALE` çerezinde, varsayılan `tr`)
- İçerik Supabase'de tutulur ve `/admin` paneli ile yönetilir. Supabase yapılandırılmamışsa `content/` altındaki veri kullanılır
- Yayın: Vercel (GitHub'a push ile otomatik)

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (localhost:3000) |
| `npm run lint` | ESLint |
| `npm run build` | Üretim derlemesi ve tip denetimi |

Bir işi bitmiş saymadan önce `npm run lint` ve `npm run build` hatasız geçmelidir.

## Mimari

```
src/
  app/                   tek sayfa (hero, hakkımda, deneyim, blog, iletişim bölümleri; adres hep `/`), blog/[slug] yazı sayfası, admin
  components/ui/         genel parçalar (Button, Card, Tag): iş mantığı içermez
  components/sections/   sayfa bölümleri (Hero, ProjectGrid, Contact)
  content/profile.ts     ad, unvan, sosyal bağlantılar, yetenekler
  messages/tr.json, en.json   arayüz metinleri
  lib/                   yardımcı fonksiyonlar
```

- Sayfalar yalnızca bölümleri dizer; görünüm bileşenlerde, veri `content/` altındadır.
- Bileşen içine sabit metin yazılmaz: arayüz metni `messages/`, proje ve profil verisi `content/` altından gelir.
- Yeni deneyim ve blog yazısı `/admin` panelinden eklenir; bileşen değişmez. Projeler ve sertifikalar sayfaları kaldırıldı (veri tabloları duruyor).
- Bir soyutlama ancak ikinci kullanımı ortaya çıkınca eklenir. Durum yönetimi kütüphanesi ekleme.

## Tasarım

- Arayüz işi yapmadan önce `frontend-design` skill'ini kullan. Hazır şablon görünümünden kaçın: tek bir net estetik yön seç ve her sayfada koru.
- Renk, yazı tipi, boşluk ve köşe yarıçapı Tailwind tema değişkenlerinde tanımlanır; bileşende rastgele renk kodu ya da piksel değeri kullanılmaz.
- Açık ve koyu tema birlikte desteklenir, sistem tercihini izler.
- Önce mobil tasarlanır; 360 piksel genişlikte yatay kaydırma olmaz.
- Animasyon azdır ve amaçlıdır; `prefers-reduced-motion` açıkken kapanır.
- Yazı tipleri `next/font`, görseller `next/image` ile yüklenir.

## Kalite

- Erişilebilirlik: anlamsal HTML, klavyeyle gezinme, görünür odak halkası, WCAG AA kontrast, her görselde `alt`.
- SEO: her sayfada dile göre `metadata`, Open Graph görseli, `sitemap.ts`, `robots.ts`, `hreflang`.
- Hedef: Lighthouse'ta dört başlıkta 95 ve üzeri.
- Yeni bağımlılık eklemeden önce nedenini söyle ve onay al.

## Token tasarrufu

- Yanıtlar kısadır: ne değişti ve hangi komut ne sonuç verdi. Kodu yanıtta tekrar etme, değişmeyen dosyayı yeniden yazma.
- Yalnızca işle ilgili dosyaları oku; `node_modules`, `.next` ve kilit dosyalarını okuma.
- Bir işi tek seferde ve en küçük değişiklikle bitir; istenmeyen özellik, soyutlama ya da yeniden düzenleme ekleme.
- Alt ajan yalnızca kullanıcı isterse kullanılır.

## İçerik

- Kişisel bilgi (ad, iş geçmişi, proje ayrıntısı, bağlantı) uydurulmaz. Eksikse kullanıcıya sor, yer tutucuyu `TODO` ile işaretle.
- Metinler birinci tekil kişiyle, kısa ve somut yazılır; abartılı sıfat kullanılmaz.
- Türkçe ve İngilizce metinler birlikte güncellenir; bir dilde eksik anahtar bırakılmaz.

## Git

- Değişiklikler `feature/*` dalında yapılır ve pull request ile `main`'e girer.
- Commit iletileri Conventional Commits biçimindedir (`feat`, `fix`, `docs`, `style`, `refactor`).
- `.env*` dosyaları ve gizli bilgiler depoya yazılmaz.
