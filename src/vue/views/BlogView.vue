<template>
  <div class="page">

    <!-- NAV -->
    <nav class="site-nav">
      <div class="nav-inner">
        <div class="nav-left">
          <RouterLink to="/" class="nav-logo">
            <span class="logo-hex">⬡</span>
            <span class="logo-word">TERRA</span>
          </RouterLink>
          <div class="nav-links">
            <RouterLink to="/" class="nav-link"><span class="ng">◉</span>HOME</RouterLink>
            <a href="/blueprint" class="nav-link"><span class="ng">◧</span>BLUEPRINT</a>
            <RouterLink to="/dashboard" class="nav-link"><span class="ng">▦</span>DASHBOARD</RouterLink>
            <RouterLink to="/blog" class="nav-link active"><span class="ng">◎</span>BLOG</RouterLink>
            <a href="/lab" class="nav-link"><span class="ng">⊟</span>LAB</a>
          </div>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="nav-pwd">PWD VISION WORKS ⟶</a>
      </div>
    </nav>

    <!-- HERO -->
    <section class="hero">
      <div class="wrap">
        <div class="live-row">
          <span class="pulse-dot"></span>
          <span class="live-text">ACTIVE DEVELOPMENT · BUILD IN PUBLIC</span>
        </div>
        <h1 class="hero-h1">TERRA Lab</h1>
        <p class="hero-sub">บันทึกการพัฒนาแพลตฟอร์ม Open Sensor สำหรับสวนลำไย ดงก๋ำ เชียงใหม่ — ตั้งแต่ ESP32 ตัวแรกจนถึงระบบ irrigation อัตโนมัติเต็มรูปแบบ เขียนโค้ด, ต่อวงจร, และแชร์ทุกความผิดพลาดที่เจอระหว่างทาง</p>
        <div class="stack-row">
          <span v-for="b in ['ESP32', 'Rust', 'Raspberry Pi 5', 'Cloudflare Workers']" :key="b" class="stack-badge">{{ b }}</span>
        </div>
        <div class="hero-ctas">
          <a href="/blueprint" class="cta-bright">ดู System Blueprint →</a>
          <a href="/lab" class="cta-dim">แผนทดสอบเซนเซอร์ →</a>
        </div>
      </div>
    </section>

    <!-- FEATURED -->
    <section v-if="featuredPost" class="featured-section">
      <div class="wrap">
        <div class="section-eyebrow">LATEST EPISODE</div>
        <RouterLink :to="`/blog/${featuredPost.slug}`" class="featured-card">
          <div class="feat-left">
            <div class="feat-meta">
              <span class="ep-label">{{ epLabel(featuredPost) }}</span>
              <span class="badge-pub">PUBLISHED</span>
            </div>
            <h2 class="feat-title">{{ featuredPost.title }}</h2>
            <p class="feat-excerpt">{{ featuredPost.excerpt }}</p>
            <div class="feat-tags">
              <span v-for="tag in featuredPost.tags.slice(0, 4)" :key="tag" class="chip">{{ tag }}</span>
            </div>
            <div class="feat-foot">{{ formatDate(featuredPost.date) }} · {{ readTime(featuredPost) }}</div>
          </div>
          <div class="feat-right">
            <img
              v-if="featuredPost.coverImage"
              :src="featuredPost.coverImage"
              :alt="featuredPost.title"
              class="feat-cover-img"
            />
            <div v-else class="img-placeholder">ยังไม่มีภาพปก — ตั้งค่าได้ใน Admin → Posts → Cover Image</div>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- ALL EPISODES -->
    <section class="episodes-section">
      <div class="wrap">
        <div class="filter-row">
          <div class="section-eyebrow" style="margin-bottom:0">ALL EPISODES</div>
          <div class="filter-chips">
            <button
              v-for="chip in tagChips"
              :key="chip.id"
              class="filter-chip"
              :class="{ active: activeTag === chip.id }"
              @click="activeTag = chip.id"
            >{{ chip.label }}</button>
          </div>
        </div>
        <div class="post-grid">
          <RouterLink
            v-for="post in filteredPosts"
            :key="post.slug"
            :to="`/blog/${post.slug}`"
            class="post-card"
          >
            <div class="card-meta">
              <span class="ep-label">{{ epLabel(post) }}</span>
              <span class="badge-pub">PUBLISHED</span>
            </div>
            <h3 class="card-title">{{ post.title }}</h3>
            <p class="card-excerpt">{{ post.excerpt }}</p>
            <div class="card-tags">
              <span v-for="tag in post.tags.slice(0, 3)" :key="tag" class="chip sm">{{ tag }}</span>
            </div>
            <div class="card-foot">{{ formatDate(post.date) }} · {{ readTime(post) }}</div>
          </RouterLink>
        </div>
        <div v-if="filteredPosts.length === 0" class="empty-state">
          ไม่มีบทความในหมวด "{{ activeTag }}" ในขณะนี้
        </div>
      </div>
    </section>

    <!-- CTA BAND -->
    <div class="cta-band">
      <div class="wrap cta-inner">
        <div>
          <div class="cta-heading">อยากได้ระบบเซนเซอร์แบบนี้ในโปรเจกต์ของคุณ?</div>
          <div class="cta-sub">PWD Vision Works รับออกแบบและติดตั้งระบบ IoT / Edge AI ให้ลูกค้า — จากฮาร์ดแวร์ที่ใช้จริงใน TERRA</div>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="cta-btn">ติดต่อ PWD Vision Works ⟶</a>
      </div>
    </div>

    <!-- FOOTER -->
    <footer class="site-footer">
      TERRA © 2026 — an open build-in-public project by PWD Vision Works · MIT Licensed
    </footer>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { posts as staticPosts } from '../data/posts'
import type { Post } from '../data/posts'

// Merge static + D1 posts
const apiPosts = ref<Post[]>([])
onMounted(async () => {
  try {
    const res = await fetch('/api/posts')
    if (res.ok) apiPosts.value = await res.json()
  } catch {}
})

const allPosts = computed<Post[]>(() => {
  const map = new Map<string, Post>(staticPosts.map(p => [p.slug, p]))
  apiPosts.value.forEach(p => map.set(p.slug, p))
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date))
})

const featuredPost = computed(() => allPosts.value[0] ?? null)

// Tag filter
const activeTag = ref('all')

const tagChips = computed(() => {
  const tagSet = new Set<string>()
  allPosts.value.forEach(p => p.tags.forEach(t => tagSet.add(t)))
  const chips = [{ id: 'all', label: 'All' }]
  tagSet.forEach(t => chips.push({ id: t, label: t }))
  return chips
})

const filteredPosts = computed(() => {
  const posts = allPosts.value
  if (activeTag.value === 'all') return posts
  return posts.filter(p => p.tags.includes(activeTag.value))
})

function epLabel(post: Post): string {
  const match = post.slug.match(/ep(\d+)/i)
  if (match) return `EP${match[1].padStart(2, '0')}`
  return (post.track || 'LOG').toUpperCase()
}

function readTime(post: Post): string {
  if (!post.content) return '5 min read'
  const words = post.content.trim().split(/\s+/).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Sarabun:wght@400;500;600;700&display=swap');

/* ── TOKENS ── */
.page {
  --bg-void:       #0e1008;
  --bg-panel:      #161a0c;
  --bg-surface:    #1e2414;
  --bg-hover:      #252e18;
  --border-dim:    rgba(140,160,80,0.14);
  --border-card:   rgba(140,160,80,0.24);
  --border-bright: rgba(180,200,80,0.55);
  --cyan:          #c8a832;
  --cyan-dim:      rgba(200,168,50,0.65);
  --green:         #7ab648;
  --green-dim:     rgba(122,182,72,0.15);
  --amber:         #d4841a;
  --amber-dim:     rgba(212,132,26,0.16);
  --text-primary:  rgba(235,225,200,0.94);
  --text-secondary:rgba(197,187,160,0.68);
  --text-muted:    rgba(150,140,110,0.55);
  --mil-tan:       #c4a882;
  --mil-sand:      #d9c9a8;
  --font-display:  'Rajdhani', sans-serif;
  --font-ui:       'Inter', sans-serif;
  --font-data:     'JetBrains Mono', monospace;
  --font-thai:     'Sarabun', sans-serif;
  --radius-sm:     4px;
  --radius-md:     8px;
  --shadow-card:   0 1px 8px rgba(0,0,0,0.5);

  background: var(--bg-void);
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-size: 15px;
  line-height: 1.6;
  min-height: 100vh;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
a { color: var(--cyan); text-decoration: none; }
a:hover { color: var(--mil-sand); text-decoration: underline; }

@keyframes pulseDot {
  0%,100% { opacity:1; transform:scale(1); }
  50% { opacity:0.4; transform:scale(0.85); }
}

.wrap { max-width: 1180px; margin: 0 auto; padding: 0 32px; }

/* ── NAV ── */
.site-nav {
  position: sticky; top: 0; z-index: 50;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-card);
  height: 68px; display: flex; align-items: center;
  padding: 0 32px;
  backdrop-filter: blur(8px);
}
.nav-inner {
  width: 100%; max-width: 1180px; margin: 0 auto;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
}
.nav-left { display: flex; align-items: center; gap: 28px; }

.nav-logo {
  display: flex; align-items: center; gap: 8px; text-decoration: none;
}
.logo-hex { font-size: 22px; color: var(--cyan); }
.logo-word {
  font-family: var(--font-display); font-weight: 700; font-size: 22px;
  letter-spacing: 0.08em; color: var(--text-primary);
}

.nav-links { display: flex; align-items: center; gap: 4px; }
.nav-link {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 12px; border-radius: var(--radius-sm);
  font-family: var(--font-ui); font-size: 12px; font-weight: 600;
  letter-spacing: 0.06em; color: var(--text-secondary);
  text-decoration: none; transition: color 0.2s, background 0.2s;
}
.nav-link:hover { color: var(--text-primary); background: var(--bg-hover); text-decoration: none; }
.nav-link.active,
.nav-link.router-link-active {
  background: rgba(200,168,50,0.12);
  border: 1px solid var(--border-card);
  color: var(--text-primary);
}
.ng { color: var(--cyan); font-size: 13px; }

.nav-pwd {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 16px;
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm);
  color: var(--cyan); font-size: 12px; font-weight: 700;
  letter-spacing: 0.06em; white-space: nowrap;
  text-decoration: none; transition: background 0.2s;
}
.nav-pwd:hover { background: rgba(200,168,50,0.08); text-decoration: none; }

/* ── HERO ── */
.hero { padding: 72px 0 48px; }

.live-row {
  display: flex; align-items: center; gap: 8px; margin-bottom: 18px;
}
.pulse-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--green); display: inline-block;
  animation: pulseDot 2s infinite ease;
}
.live-text {
  font-family: var(--font-data); font-size: 12px;
  letter-spacing: 0.12em; color: var(--green);
}

.hero-h1 {
  font-family: var(--font-display); font-weight: 700;
  font-size: clamp(40px,7vw,76px); line-height: 1.02;
  letter-spacing: 0.01em; margin-bottom: 20px;
  color: var(--text-primary);
}

.hero-sub {
  max-width: 680px; font-size: 18px; font-family: var(--font-thai);
  color: var(--text-secondary); margin-bottom: 28px; line-height: 1.7;
}

.stack-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
.stack-badge {
  padding: 5px 12px; border-radius: var(--radius-sm);
  border: 1px solid var(--border-card); background: var(--bg-panel);
  font-family: var(--font-data); font-size: 12px;
  color: var(--mil-tan); letter-spacing: 0.04em;
}

.hero-ctas { display: flex; gap: 12px; flex-wrap: wrap; }
.cta-bright {
  padding: 10px 20px; border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm); color: var(--cyan);
  font-size: 13px; font-weight: 600; text-decoration: none; transition: background 0.2s;
}
.cta-bright:hover { background: rgba(200,168,50,0.08); text-decoration: none; }
.cta-dim {
  padding: 10px 20px; border: 1px solid var(--border-dim);
  border-radius: var(--radius-sm); color: var(--text-secondary);
  font-size: 13px; font-weight: 600; text-decoration: none; transition: background 0.2s;
}
.cta-dim:hover { background: var(--bg-hover); text-decoration: none; }

/* ── SECTION EYEBROW ── */
.section-eyebrow {
  font-family: var(--font-data); font-size: 11px;
  letter-spacing: 0.15em; color: var(--text-muted);
  margin-bottom: 14px;
}

/* ── FEATURED ── */
.featured-section { padding: 0 0 56px; }

.featured-card {
  display: grid; grid-template-columns: 1.1fr 0.9fr;
  background: var(--bg-panel); border: 1px solid var(--border-card);
  border-radius: var(--radius-md); overflow: hidden;
  box-shadow: var(--shadow-card); text-decoration: none; color: inherit;
  transition: border-color 0.2s;
}
.featured-card:hover { border-color: var(--border-bright); text-decoration: none; }

.feat-left {
  padding: 36px; display: flex; flex-direction: column;
  justify-content: center; gap: 14px;
}
.feat-meta { display: flex; align-items: center; gap: 10px; }
.ep-label {
  font-family: var(--font-data); font-size: 12px;
  letter-spacing: 0.1em; color: var(--cyan);
}
.badge-pub {
  padding: 2px 8px; border-radius: var(--radius-sm);
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.06em;
  background: var(--green-dim); color: var(--green);
  border: 1px solid rgba(122,182,72,0.35);
}
.feat-title {
  font-family: var(--font-display); font-weight: 700;
  font-size: 30px; line-height: 1.15; color: var(--text-primary); margin: 0;
}
.feat-excerpt { margin: 0; color: var(--text-secondary); font-size: 15px; }
.feat-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
.feat-foot {
  font-family: var(--font-data); font-size: 12px;
  color: var(--text-muted); margin-top: 6px;
}

.feat-right {
  background: var(--bg-surface);
  border-left: 1px solid var(--border-card);
  display: flex; align-items: center; justify-content: center;
  min-height: 260px; overflow: hidden;
}
.feat-cover-img {
  width: 100%; height: 100%; object-fit: cover;
  display: block;
}
.img-placeholder {
  border: 1px dashed var(--border-bright);
  border-radius: var(--radius-sm);
  padding: 20px; color: var(--text-muted);
  font-size: 12px; text-align: center; max-width: 220px;
  font-family: var(--font-data);
}

/* ── EPISODES GRID ── */
.episodes-section { padding: 0 0 80px; }

.filter-row {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 20px; flex-wrap: wrap; gap: 16px;
}
.filter-chips { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-chip {
  padding: 6px 14px; border-radius: var(--radius-sm);
  font-size: 12px; font-weight: 600; letter-spacing: 0.03em;
  background: var(--bg-panel); color: var(--text-secondary);
  border: 1px solid var(--border-card);
  cursor: pointer; transition: all 0.15s;
  font-family: var(--font-ui);
}
.filter-chip.active,
.filter-chip:hover {
  background: rgba(200,168,50,0.18);
  color: var(--cyan);
  border-color: var(--border-bright);
}

.post-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px,1fr));
  gap: 20px;
}

.post-card {
  cursor: pointer; display: flex; flex-direction: column; gap: 12px;
  padding: 22px; background: var(--bg-panel);
  border: 1px solid var(--border-card);
  border-radius: var(--radius-md); box-shadow: var(--shadow-card);
  text-decoration: none; color: inherit;
  transition: border-color 0.2s, background 0.2s;
}
.post-card:hover { border-color: var(--border-bright); background: var(--bg-hover); text-decoration: none; }

.card-meta { display: flex; align-items: center; gap: 8px; }
.card-title {
  margin: 0; font-family: var(--font-display); font-weight: 600;
  font-size: 19px; line-height: 1.25; color: var(--text-primary);
}
.card-excerpt { margin: 0; color: var(--text-secondary); font-size: 13px; flex: 1; }
.card-tags { display: flex; gap: 6px; flex-wrap: wrap; }
.card-foot {
  font-family: var(--font-data); font-size: 11px; color: var(--text-muted);
  border-top: 1px solid var(--border-dim); padding-top: 10px; margin-top: 2px;
}

/* ── TAG CHIPS ── */
.chip {
  padding: 2px 9px; border-radius: var(--radius-sm);
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.05em;
  background: rgba(200,168,50,0.12); color: var(--cyan);
  border: 1px solid var(--border-card);
}
.chip.sm {
  padding: 2px 8px; font-size: 9px; letter-spacing: 0.04em;
  background: rgba(200,168,50,0.10); border-color: var(--border-dim);
}

.empty-state {
  padding: 40px 0; text-align: center;
  color: var(--text-muted); font-family: var(--font-data); font-size: 13px;
}

/* ── CTA BAND ── */
.cta-band {
  border-top: 1px solid var(--border-card);
  background: var(--bg-panel);
}
.cta-inner {
  padding: 48px 32px;
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 20px;
}
.cta-heading {
  font-family: var(--font-display); font-weight: 700;
  font-size: 22px; color: var(--text-primary); margin-bottom: 6px;
}
.cta-sub { color: var(--text-secondary); font-size: 14px; font-family: var(--font-thai); }
.cta-btn {
  padding: 12px 22px; border-radius: var(--radius-sm);
  background: rgba(200,168,50,0.15);
  border: 1px solid var(--border-bright);
  color: var(--cyan); font-weight: 700; font-size: 13px;
  white-space: nowrap; text-decoration: none; transition: background 0.2s;
}
.cta-btn:hover { background: rgba(200,168,50,0.25); text-decoration: none; }

/* ── FOOTER ── */
.site-footer {
  padding: 32px; text-align: center;
  color: var(--text-muted); font-size: 12px;
  font-family: var(--font-data);
}

/* ── RESPONSIVE ── */
@media (max-width: 900px) {
  .nav-links { display: none; }
}
@media (max-width: 640px) {
  .site-nav { padding: 0 16px; }
  .hero { padding: 48px 0 32px; }
  .wrap { padding: 0 16px; }
  .featured-card { grid-template-columns: 1fr; }
  .feat-right { display: none; }
  .post-grid { grid-template-columns: 1fr; }
  .cta-inner { flex-direction: column; }
}
</style>
