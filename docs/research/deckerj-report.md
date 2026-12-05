# deckerj.com araştırma raporu ve uygulama planı

Detaylar: `deckerj-1-layout.md`, `deckerj-2-tokens.md`, `deckerj-3-motion.md`, `deckerj-4-tech.md`.
Amaç: aynı kalite ve his. Metin, görsel, logo ve marka kopyalanmaz.

## Siteyi özetle

- Elle yazılmış tek sayfa: ~115 KB satır içi CSS, ~105 KB satır içi vanilla JS. GSAP, Lenis, three.js yok. Vercel'de.
- Düzen: sabit menü, 340vh'lık sabitlenmiş hero, sonra Hakkında, Süreç, Büyüme, Yapay zeka, İşler, Oyun, mavi iletişim paneli (altbilgi içinde). İçerik genişliği 1180px.
- Tasarım dili: beyaz zemin, #141414 yazı, tek doygun mavi (#1f3dff). Ana imza: 2px siyah çerçeveli, sert gölgeli (0 4px 0), ±2-3° eğik hap düğmeler. Yazı tipleri: Bricolage Grotesque (başlık), Inter (gövde), JetBrains Mono (etiket), Reenie Beanie (el yazısı not).
- Hareket: canvas 2D parçacık portre (yay + fare itmesi), gözlük camında SVG kırılma efekti, Blender'dan alınmış sprite-sheet 3D nesneler, "basılı tut" düğmesi, sürükle-bırak oyun alanı. Hepsi `requestAnimationFrame`, `IntersectionObserver`, CSS ile.
- Mobil: 1000/860/760/700/600px kırılımları, dokunma hedefleri 44px+, `prefers-reduced-motion` neredeyse her yerde destekleniyor.

## Bizim için ne mümkün, ne değil

| Öğe | Durum |
|---|---|
| Hap menü, sert gölgeli düğmeler, tipografi, renk sistemi | Kolay, birebir hissi verilir |
| Sabitlenmiş hero, scroll ile ilerleyen sahneler | Orta, `--p` ilerleme değişkeni + CSS |
| Parçacık portre (stipple) | Senin fotoğrafın gerekir; canvas ile yapılır |
| Fareyle dağılan parçacıklar | Zaten yaptığımız fikir, bu hâliyle daha güçlü |
| Gözlük camı kırılma efekti | Fotoğrafa bağlı, sonraya bırakılabilir |
| Blender 3D nesneler (şapka, anahtar, el) | Bizde yok; Blender çalışması gerekir. Önerim: atla |
| "Basılı tut" düğmesi, oyun alanı | Orta; kişisel nesne fotoğrafları gerekir |
| Şifreli proje kartı | Projeler bölümü istemediğin için gerekmez |

## Önerilen plan (onayına sunulur)

1. **Temel:** tasarım değerlerini `DESIGN.md` ve Tailwind temasına yaz (renkler, fontlar, hap bileşeni, gölge, boşluk). Bricolage Grotesque Türkçe karakterleri destekliyorsa kullan, değilse yakın bir font.
2. **Hero:** hap menü, TR/EN, e-posta kopyala düğmesi, büyük başlık, parçacık portre (fotoğrafınla) ve fareyle etkileşim. Sabitlenmiş kaydırma sahnesi.
3. **Bölümler:** Hakkımda, Deneyim (CloudSpark, Nevisoft, CranioCatch), Yetenekler/yapay zeka çalışmaları, İletişim (mavi panel, altbilgi). Bölümlerin kendi küçük demosu: örneğin RAG akışı çizimi.
4. **Cila:** reduced-motion, mobil (360px), SEO (hreflang dahil), Lighthouse 95+.

Önce yalnızca hero'yu yapıp yerelde gösteririm, sonra bölümleri eklerim.

## Onayına ihtiyaç duyan kararlar

1. Parçacık portre için **fotoğrafın** (yüz net, düz arka plan, tercihen kapalı hava ışığı). Fotoğraf yoksa portre yerine parçacık bulutu kalır.
2. Mavi (#1f3dff) vurgu rengi aynen mi, kendi rengin mi?
3. 3D nesneler ve oyun alanı: atlayalım mı?
4. Bölüm listesi: Hakkımda, Deneyim, Yapay zeka, İletişim uygun mu?
