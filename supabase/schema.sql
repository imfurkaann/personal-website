-- Portföy sitesi şeması. Supabase SQL Editor'de bir kez çalıştır.
-- Yönetici e-postası: admin yazma yetkisi yalnızca bu adrese verilir.

create table if not exists public.profile (
  id int primary key default 1 check (id = 1),
  name text not null,
  title_tr text not null,
  title_en text not null,
  intro_tr text not null,
  intro_en text not null,
  summary_tr text not null,
  summary_en text not null,
  email text not null,
  socials jsonb not null default '[]'::jsonb,
  skills text[] not null default '{}'
);

create table if not exists public.experience (
  id bigint generated always as identity primary key,
  role text not null,
  company text not null,
  period_tr text not null,
  period_en text not null,
  highlights jsonb not null default '[]'::jsonb,
  sort_order int not null default 0
);

create table if not exists public.certificates (
  id bigint generated always as identity primary key,
  name text not null,
  issuer text not null,
  year text not null,
  sort_order int not null default 0
);

create table if not exists public.projects (
  slug text primary key,
  title_tr text not null,
  title_en text not null,
  description_tr text not null,
  description_en text not null,
  tech text[] not null default '{}',
  links jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  image_src text,
  image_alt_tr text,
  image_alt_en text,
  sort_order int not null default 0
);

alter table public.profile enable row level security;
alter table public.experience enable row level security;
alter table public.certificates enable row level security;
alter table public.projects enable row level security;

-- Herkes okuyabilir.
create policy "public read profile" on public.profile for select using (true);
create policy "public read experience" on public.experience for select using (true);
create policy "public read certificates" on public.certificates for select using (true);
create policy "public read projects" on public.projects for select using (true);

-- Yalnızca yönetici e-postasıyla giriş yapmış kullanıcı yazabilir.
create policy "admin write profile" on public.profile for all to authenticated
  using ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com');
create policy "admin write experience" on public.experience for all to authenticated
  using ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com');
create policy "admin write certificates" on public.certificates for all to authenticated
  using ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com');
create policy "admin write projects" on public.projects for all to authenticated
  using ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com');

-- Başlangıç verisi (mevcut içerik).
insert into public.profile (id, name, title_tr, title_en, intro_tr, intro_en, summary_tr, summary_en, email, socials, skills) values (
  1,
  'Furkan Çelik',
  'Software & AI Engineer',
  'Software & AI Engineer',
  'Yapay zeka destekli yazılımlar geliştiriyorum: veri analizinden büyük dil modeli uygulamalarına kadar uçtan uca.',
  'I build AI-powered software, from data analysis to large language model applications, end to end.',
  'Matematik ve Bilgisayar Bilimleri okudum. Python ile veri odaklı yazılımlar ve büyük dil modeli (LLM) uygulamaları geliştiriyorum. Sağlık, üretim ve konaklama gibi alanlarda makine öğrenmesi ve RAG tabanlı çözümler yaptım.',
  'I studied Mathematics and Computer Science. I build data-driven software and large language model (LLM) applications with Python. I have worked on machine learning and RAG-based solutions in healthcare, manufacturing and hospitality.',
  'imfurkaann@gmail.com',
  '[{"label":"GitHub","href":"https://github.com/imfurkaann"},{"label":"LinkedIn","href":"https://www.linkedin.com/in/imfurkaann/"}]'::jsonb,
  array['Python','SQL','Pandas','NumPy','scikit-learn','LangChain','LLM','RAG','Prompt Engineering','Stable Diffusion','Computer Vision','Matplotlib','Seaborn','Git','Google Cloud Platform']
) on conflict (id) do nothing;

insert into public.experience (role, company, period_tr, period_en, highlights, sort_order) values
  ('Software & AI Engineer', 'CloudSpark', 'Kasım 2026 – Devam ediyor', 'November 2026 – Present',
   '[{"tr":"Yazılım ve yapay zeka projelerinde geliştirme yapıyorum.","en":"I develop software and AI projects."}]'::jsonb, 1),
  ('Data Scientist Intern', 'Nevisoft', 'Aralık 2022 – Haziran 2023', 'December 2022 – June 2023',
   '[{"tr":"Veri hazırlama ve model karşılaştırma için yeniden kullanılabilir bir makine öğrenmesi iş akışı ve Ar-Ge ortamı kurdum.","en":"Built a reusable machine learning workflow and research environment for data preparation and model comparison."},{"tr":"Böbrek hastalığı tespiti için bir sınıflandırma modeli, üretim hatalarını yaklaşık dört saat önceden tahmin eden bir zaman serisi modeli geliştirdim.","en":"Developed a classification model for kidney disease detection and a time-series model that predicts production errors about four hours ahead."}]'::jsonb, 2),
  ('AI Developer', 'CranioCatch', 'Haziran 2023 – Aralık 2023', 'June 2023 – December 2023',
   '[{"tr":"İşaret dilleri için Stable Diffusion ve ControlNet ile sentetik görsel veri seti oluşturdum.","en":"Generated synthetic image datasets for sign languages with Stable Diffusion and ControlNet."},{"tr":"Diş hekimleri için RAG tabanlı bir soru-cevap sistemi ve yerel çalışan bir dil modeli çözümüne katkı sağladım.","en":"Contributed to a RAG-based question answering system for dentists and a locally running language model solution."}]'::jsonb, 3);

insert into public.certificates (name, issuer, year, sort_order) values
  ('Örnek Sertifika', 'Örnek Kurum', '2026', 1);

insert into public.projects (slug, title_tr, title_en, description_tr, description_en, tech, links, featured, sort_order) values
  ('hotel-ai', 'Dosi Bot: Otel Asistanı', 'Dosi Bot: Hotel Assistant',
   'Oteller için sesli ve yazılı, çok dilli bir misafir asistanı. Çok ajanlı yapısı, otel dokümanları üzerinde RAG ve veritabanı entegrasyonu ile çalışır.',
   'A multilingual voice and chat guest assistant for hotels. Its multi-agent design combines RAG over hotel documents with database integration.',
   array['Python','FastAPI','RAG','OpenAI Whisper','Redis','SQLAlchemy'],
   '[{"label":"GitHub","href":"https://github.com/imfurkaann/hotel_ai"}]'::jsonb, true, 1),
  ('calorie-ai', 'CaloriAI: Kalori Hesaplama API', 'CaloriAI: Calorie Estimation API',
   'Yemek görsellerinden kalori ve besin değeri tahmin eden bir backend. GPT-4o ile çalışır, Gemini''ye yedeklenir ve sonuçları USDA verisiyle doğrular.',
   'A backend that estimates calories and nutrition from food images. It runs on GPT-4o with Gemini as fallback and checks results against USDA data.',
   array['Python','FastAPI','Celery','Redis','PostgreSQL','OpenAI API'],
   '[{"label":"GitHub","href":"https://github.com/imfurkaann/calorie-ai"}]'::jsonb, true, 2),
  ('llm-rag', 'Doküman Analizi ve Soru-Cevap Botu', 'Document Analysis and Q&A Bot',
   'CSV, TXT ve PDF dosyası yükleyip içeriği hakkında soru sorulabilen bir bot. Chroma ile anlamsal arama yapar.',
   'A bot where you upload CSV, TXT or PDF files and ask questions about their content. It uses Chroma for semantic retrieval.',
   array['Python','LangChain','OpenAI','Chroma','Gradio'],
   '[{"label":"GitHub","href":"https://github.com/imfurkaann/LLM-RAG"}]'::jsonb, true, 3),
  ('automl', 'AutoML Projesi', 'AutoML Project',
   'Veri yüklemekten model eğitimine kadar makine öğrenmesi sürecini otomatikleştiren bir web arayüzü. İstatistik, grafik ve performans metrikleri üretir.',
   'A web interface that automates the machine learning pipeline, from data upload to model training. It produces statistics, charts and performance metrics.',
   array['Python','scikit-learn','Pandas','MongoDB'],
   '[{"label":"GitHub","href":"https://github.com/imfurkaann/autoML"}]'::jsonb, false, 4),
  ('multiple-disease-detection', 'Çoklu Hastalık Risk Tahmini', 'Multiple Disease Risk Prediction',
   'Kalp krizi riski, vücut yağ oranı ve astım için risk tahmini yapan bir yapay zeka modeli ve web arayüzü. Tıbbi tanı yerine geçmez.',
   'An AI model and web interface that estimate risk for heart attack, body fat and asthma. It is not a medical diagnosis.',
   array['Python','Machine Learning','Gradio'],
   '[{"label":"GitHub","href":"https://github.com/imfurkaann/Multiple-Disease-Detection"}]'::jsonb, false, 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Blog (yeni). TASLAK: canlı veritabanına henüz uygulanmadı.
-- Mevcut tablolara ve verilere dokunmaz; yeniden çalıştırılabilir.
-- ---------------------------------------------------------------------------

create table if not exists public.posts (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_tr text not null,
  title_en text not null,
  excerpt_tr text not null,
  excerpt_en text not null,
  content_tr text not null,        -- Markdown
  content_en text not null,        -- Markdown
  cover_src text,
  cover_alt_tr text,
  cover_alt_en text,
  published boolean not null default false,
  published_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx
  on public.posts (published, published_at desc);

alter table public.posts enable row level security;

-- Herkes yalnızca yayımlanmış yazıları okuyabilir; taslaklar görünmez.
drop policy if exists "public read published posts" on public.posts;
create policy "public read published posts" on public.posts
  for select using (published = true);

-- Yalnızca yönetici e-postası okuyup (taslaklar dahil) yazabilir.
drop policy if exists "admin write posts" on public.posts;
create policy "admin write posts" on public.posts for all to authenticated
  using ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'imfurkaann@gmail.com');

-- updated_at alanını her güncellemede yeniler.
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at before update on public.posts
  for each row execute function public.set_updated_at();
