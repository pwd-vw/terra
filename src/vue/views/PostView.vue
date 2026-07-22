<template>
  <!-- FOUND -->
  <div v-if="post" class="page">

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

    <!-- POST BODY -->
    <div class="post-wrap">

      <!-- BREADCRUMB -->
      <div class="breadcrumb">
        <RouterLink to="/blog" class="bc-link">TERRA Lab</RouterLink>
        <span class="bc-sep">›</span>
        <span class="bc-cur">{{ epLabel }}</span>
      </div>

      <!-- POST META -->
      <div class="post-meta-row">
        <span class="ep-label">{{ epLabel }}</span>
        <span class="badge-pub">PUBLISHED</span>
      </div>

      <h1 class="post-title">{{ post.title }}</h1>

      <div class="post-chips">
        <span v-for="tag in post.tags" :key="tag" class="chip">{{ tag }}</span>
      </div>
      <div class="post-date">{{ formatDate(post.date) }} · {{ readTime }}</div>

      <!-- HERO IMAGE -->
      <div class="hero-img-wrap" v-if="post.coverImage">
        <img :src="post.coverImage" :alt="post.title" class="hero-img" loading="eager" />
      </div>

      <!-- ARTICLE CONTENT -->
      <article class="post-body" v-html="renderedContent" />

      <!-- HARDWARE CALLOUT -->
      <div v-if="post.products && post.products.length" class="hw-callout">
        <div>
          <div class="hw-label">HARDWARE USED IN THIS EPISODE</div>
          <div v-for="p in post.products" :key="p.url" class="hw-product">{{ p.name }}</div>
        </div>
        <div class="hw-links">
          <a
            v-for="p in post.products"
            :key="p.url"
            :href="p.url"
            target="_blank" rel="noopener"
            class="hw-btn"
          >ดูสินค้าที่ PWD Vision Works ⟶</a>
        </div>
      </div>

      <!-- PREV / NEXT -->
      <div class="post-nav">
        <RouterLink v-if="prevPost" :to="`/blog/${prevPost.slug}`" class="nav-prev">
          <div class="pn-label">← PREV</div>
          <div class="pn-title">{{ prevPost.title }}</div>
        </RouterLink>
        <div v-else />
        <RouterLink v-if="nextPost" :to="`/blog/${nextPost.slug}`" class="nav-next">
          <div class="pn-label">NEXT →</div>
          <div class="pn-title">{{ nextPost.title }}</div>
        </RouterLink>
        <div v-else />
      </div>

    </div>

    <!-- COMMENTS -->
    <section class="comments-section">
      <div class="post-wrap">
        <div class="cmt-header">
          <h2 class="cmt-title">ความเห็น <span class="cmt-count" v-if="comments.length">({{ totalComments }})</span></h2>
        </div>

        <!-- Comment list -->
        <div class="cmt-list" v-if="comments.length">
          <div v-for="c in comments" :key="c.id" class="cmt-item">
            <div class="cmt-avatar">{{ c.author[0]?.toUpperCase() }}</div>
            <div class="cmt-body">
              <div class="cmt-meta">
                <span class="cmt-author">{{ c.author }}</span>
                <span class="cmt-date">{{ fmtCmtDate(c.created_at) }}</span>
              </div>
              <p class="cmt-text">{{ c.content }}</p>
              <button class="cmt-reply-btn" @click="startReply(c)">↩ ตอบกลับ</button>

              <!-- Replies -->
              <div v-if="c.replies?.length" class="reply-list">
                <div v-for="r in c.replies" :key="r.id" class="cmt-item reply">
                  <div class="cmt-avatar sm">{{ r.author[0]?.toUpperCase() }}</div>
                  <div class="cmt-body">
                    <div class="cmt-meta">
                      <span class="cmt-author">{{ r.author }}</span>
                      <span class="cmt-date">{{ fmtCmtDate(r.created_at) }}</span>
                    </div>
                    <p class="cmt-text">{{ r.content }}</p>
                  </div>
                </div>
              </div>

              <!-- Inline reply form -->
              <div v-if="replyTarget?.id === c.id" class="reply-form-wrap">
                <CommentForm
                  :post-slug="slug"
                  :parent-id="c.id"
                  :reply-to="c.author"
                  @submitted="onReplySubmitted"
                  @cancel="replyTarget = null"
                />
              </div>
            </div>
          </div>
        </div>

        <p v-else-if="cmtLoaded" class="cmt-empty">ยังไม่มีความเห็น — เป็นคนแรกที่แสดงความคิดเห็น!</p>

        <!-- Main comment form -->
        <div class="cmt-form-wrap" v-if="!replyTarget">
          <h3 class="cmt-form-title">แสดงความเห็น</h3>
          <CommentForm :post-slug="slug" @submitted="onCommentSubmitted" />
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="site-footer">
      TERRA © 2026 — an open build-in-public project by PWD Vision Works · MIT Licensed
    </footer>

  </div>

  <!-- 404 -->
  <div v-else-if="!loadingApi" class="page nf-page">
    <nav class="site-nav">
      <div class="nav-inner">
        <div class="nav-left">
          <RouterLink to="/" class="nav-logo">
            <span class="logo-hex">⬡</span>
            <span class="logo-word">TERRA</span>
          </RouterLink>
        </div>
        <a href="https://pwdvisionworks.com" target="_blank" rel="noopener" class="nav-pwd">PWD VISION WORKS ⟶</a>
      </div>
    </nav>
    <div class="nf-wrap">
      <div class="nf-code">404</div>
      <h1 class="nf-title">Post not found</h1>
      <p class="nf-desc">บทความนี้ยังไม่ได้ publish หรือ URL อาจเปลี่ยนไป</p>
      <RouterLink to="/blog" class="nf-back">← กลับ TERRA Lab</RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { posts as staticPosts, getPost } from '../data/posts'
import type { Post } from '../data/posts'
import CommentForm from '../components/CommentForm.vue'

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const post = ref<Post | null>(null)
const loadingApi = ref(false)

async function resolvePost(s: string) {
  const staticPost = getPost(s)
  if (staticPost) { post.value = staticPost; return }
  loadingApi.value = true
  try {
    const res = await fetch(`/api/post?slug=${encodeURIComponent(s)}`)
    post.value = res.ok ? await res.json() : null
  } catch { post.value = null }
  finally { loadingApi.value = false }
}

onMounted(() => resolvePost(slug.value))
watch(slug, resolvePost)

const staticIndex = computed(() => staticPosts.findIndex(p => p.slug === slug.value))
const prevPost = computed(() => staticIndex.value > 0 ? staticPosts[staticIndex.value - 1] : null)
const nextPost = computed(() => staticIndex.value >= 0 && staticIndex.value < staticPosts.length - 1 ? staticPosts[staticIndex.value + 1] : null)

const epLabel = computed(() => {
  if (!post.value) return ''
  const match = post.value.slug.match(/ep(\d+)/i)
  if (match) return `EP${match[1].padStart(2, '0')}`
  return (post.value.track || 'LOG').toUpperCase()
})

const readTime = computed(() => {
  if (!post.value?.content) return '5 min read'
  const words = post.value.content.trim().split(/\s+/).length
  return `${Math.max(1, Math.round(words / 200))} min read`
})

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch { return iso }
}

// ── Comments ──────────────────────────────────────────

interface Comment {
  id: number; parent_id: number | null; author: string; content: string; created_at: string
  replies?: Comment[]
}

const comments   = ref<Comment[]>([])
const cmtLoaded  = ref(false)
const replyTarget = ref<Comment | null>(null)

const totalComments = computed(() =>
  comments.value.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0)
)

async function loadComments(s: string) {
  cmtLoaded.value = false
  try {
    const res = await fetch(`/api/comments?slug=${encodeURIComponent(s)}`)
    if (res.ok) comments.value = await res.json()
  } catch {}
  cmtLoaded.value = true
}

watch(slug, s => { comments.value = []; loadComments(s) })
onMounted(() => loadComments(slug.value))

function fmtCmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch { return iso }
}

function startReply(c: Comment) {
  replyTarget.value = replyTarget.value?.id === c.id ? null : c
}

function onCommentSubmitted(approved: boolean, newCmt: Comment) {
  if (approved) {
    comments.value.push({ ...newCmt, replies: [] })
  }
}

function onReplySubmitted(approved: boolean, newCmt: Comment) {
  if (approved && replyTarget.value) {
    const parent = comments.value.find(c => c.id === replyTarget.value!.id)
    if (parent) { parent.replies ??= []; parent.replies.push(newCmt) }
  }
  replyTarget.value = null
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function renderMarkdown(md: string): string {
  return md
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre class="code-block" data-lang="${lang}"><code>${escapeHtml(code.trim())}</code></pre>`
    )
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>')
    .replace(/^\| (.+)$/gm, (line) => {
      const cells = line.split('|').map(c => c.trim()).filter(Boolean)
      return `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`
    })
    .replace(/(<tr>.*<\/tr>\n?)+/gs, m => `<table class="md-table">${m}</table>`)
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/gs, m => `<ul>${m}</ul>`)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="post-img" loading="lazy" />')
    .replace(/\n{2,}/g, '</p><p>')
}

const renderedContent = computed(() => {
  if (!post.value?.content) return ''
  return `<p>${renderMarkdown(post.value.content)}</p>`
})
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

/* ── NAV (same as BlogView) ── */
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
.nav-logo { display: flex; align-items: center; gap: 8px; text-decoration: none; }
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
.nav-link.active, .nav-link.router-link-active {
  background: rgba(200,168,50,0.12);
  border: 1px solid var(--border-card);
  color: var(--text-primary);
}
.ng { color: var(--cyan); font-size: 13px; }
.nav-pwd {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 16px; border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm); color: var(--cyan);
  font-size: 12px; font-weight: 700; letter-spacing: 0.06em;
  white-space: nowrap; text-decoration: none; transition: background 0.2s;
}
.nav-pwd:hover { background: rgba(200,168,50,0.08); text-decoration: none; }

/* ── POST LAYOUT ── */
.post-wrap {
  max-width: 820px; margin: 0 auto;
  padding: 56px 32px 100px;
}

/* ── BREADCRUMB ── */
.breadcrumb {
  display: flex; align-items: center; gap: 8px;
  font-family: var(--font-data); font-size: 12px;
  color: var(--text-muted); margin-bottom: 24px;
}
.bc-link { color: var(--cyan); }
.bc-link:hover { text-decoration: underline; }
.bc-sep { color: var(--text-muted); }
.bc-cur { color: var(--text-muted); }

/* ── POST META ── */
.post-meta-row {
  display: flex; align-items: center; gap: 10px; margin-bottom: 16px;
}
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

.post-title {
  font-family: var(--font-display); font-weight: 700;
  font-size: clamp(28px,4vw,42px); line-height: 1.15;
  color: var(--text-primary); margin: 0 0 16px;
}

.post-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.chip {
  padding: 2px 9px; border-radius: var(--radius-sm);
  font-family: var(--font-data); font-size: 10px; letter-spacing: 0.05em;
  background: rgba(200,168,50,0.12); color: var(--cyan);
  border: 1px solid var(--border-card);
}

.post-date {
  font-family: var(--font-data); font-size: 12px;
  color: var(--text-muted); margin-bottom: 32px;
}

/* ── HERO IMAGE ── */
.hero-img-wrap {
  border-radius: var(--radius-md); overflow: hidden;
  margin-bottom: 36px;
  border: 1px solid var(--border-card);
}
.hero-img {
  display: block; width: 100%; max-height: 480px;
  object-fit: cover;
}

/* ── ARTICLE BODY ── */
.post-body { color: var(--text-secondary); }

.post-body :deep(h2) {
  font-family: var(--font-display); font-weight: 600;
  font-size: 20px; line-height: 1.3; color: var(--text-primary);
  margin: 40px 0 10px;
}
.post-body :deep(h3) {
  font-family: var(--font-display); font-weight: 600;
  font-size: 17px; color: var(--text-primary);
  margin: 28px 0 8px;
}
.post-body :deep(p) {
  margin-bottom: 18px; color: var(--text-secondary);
  font-size: 15.5px; line-height: 1.75;
  font-family: var(--font-thai);
}
.post-body :deep(p:empty) { display: none; }
.post-body :deep(strong) { font-weight: 700; color: var(--text-primary); }

.post-body :deep(.inline-code) {
  font-family: var(--font-data); font-size: 13px;
  background: var(--bg-surface); padding: 2px 7px;
  border-radius: var(--radius-sm); color: var(--mil-sand);
  border: 1px solid var(--border-card);
}
.post-body :deep(.code-block) {
  margin: 0 0 24px; padding: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border-card);
  border-radius: var(--radius-sm);
  overflow-x: auto; position: relative;
}
.post-body :deep(.code-block)::before {
  content: attr(data-lang);
  position: absolute; top: 8px; right: 14px;
  font-family: var(--font-data); font-size: 9px;
  letter-spacing: 0.15em; text-transform: uppercase;
  color: var(--text-muted);
}
.post-body :deep(.code-block code) {
  font-family: var(--font-data); font-size: 13px;
  line-height: 1.65; color: var(--mil-sand);
  background: none; padding: 0; white-space: pre;
}

.post-body :deep(ul) { padding-left: 22px; margin-bottom: 18px; }
.post-body :deep(li) {
  margin-bottom: 6px; color: var(--text-secondary);
  line-height: 1.7; font-family: var(--font-thai);
}

.post-body :deep(.md-table) {
  width: 100%; border-collapse: collapse; margin: 24px 0;
  font-size: 14px; border: 1px solid var(--border-card);
}
.post-body :deep(.md-table td) {
  padding: 9px 14px; border: 1px solid var(--border-card);
  color: var(--text-secondary);
}
.post-body :deep(.md-table tr:first-child td) {
  background: var(--bg-surface); font-family: var(--font-data);
  font-size: 10px; font-weight: 700; color: var(--cyan);
  text-transform: uppercase; letter-spacing: 0.08em;
}
.post-body :deep(.md-table tr:hover td) { background: var(--bg-hover); }

.post-body :deep(.post-img) {
  display: block; max-width: 100%; height: auto;
  border-radius: var(--radius-md); margin: 28px 0;
  border: 1px solid var(--border-card);
}

/* ── HARDWARE CALLOUT ── */
.hw-callout {
  display: flex; align-items: center; justify-content: space-between;
  gap: 16px; flex-wrap: wrap;
  padding: 20px 24px;
  background: var(--bg-panel);
  border: 1px solid var(--border-card);
  border-radius: var(--radius-md);
  margin: 36px 0;
}
.hw-label {
  font-family: var(--font-data); font-size: 10px;
  letter-spacing: 0.1em; color: var(--text-muted); margin-bottom: 4px;
}
.hw-product {
  font-family: var(--font-display); font-weight: 600;
  font-size: 17px; color: var(--text-primary);
}
.hw-links { display: flex; flex-direction: column; gap: 8px; }
.hw-btn {
  padding: 9px 18px; border-radius: var(--radius-sm);
  background: rgba(200,168,50,0.15);
  border: 1px solid var(--border-bright);
  color: var(--cyan); font-weight: 700; font-size: 12px;
  white-space: nowrap; text-decoration: none; transition: background 0.2s;
}
.hw-btn:hover { background: rgba(200,168,50,0.25); text-decoration: none; }

/* ── PREV / NEXT ── */
.post-nav {
  display: flex; justify-content: space-between; gap: 16px;
  margin-top: 48px; padding-top: 24px;
  border-top: 1px solid var(--border-card);
}
.nav-prev, .nav-next {
  cursor: pointer; max-width: 48%;
  text-decoration: none; transition: opacity 0.2s;
}
.nav-next { text-align: right; margin-left: auto; }
.nav-prev:hover, .nav-next:hover { opacity: 0.8; text-decoration: none; }
.pn-label {
  font-family: var(--font-data); font-size: 10px;
  color: var(--text-muted); margin-bottom: 4px;
}
.pn-title { color: var(--cyan); font-size: 14px; font-weight: 600; }

/* ── FOOTER ── */
.site-footer {
  padding: 32px; text-align: center;
  color: var(--text-muted); font-size: 12px;
  font-family: var(--font-data);
  border-top: 1px solid var(--border-dim);
}

/* ── 404 ── */
.nf-page { min-height: 100vh; }
.nf-wrap { max-width: 820px; margin: 0 auto; padding: 80px 32px; }
.nf-code {
  font-family: var(--font-data); font-size: 80px; font-weight: 700;
  color: var(--border-card); line-height: 1; margin-bottom: 20px;
}
.nf-title {
  font-family: var(--font-display); font-size: 28px; font-weight: 700;
  color: var(--text-primary); margin-bottom: 10px;
}
.nf-desc { color: var(--text-secondary); font-size: 15px; margin-bottom: 28px; }
.nf-back {
  font-family: var(--font-data); font-size: 12px; color: var(--cyan);
}
.nf-back:hover { text-decoration: underline; }

/* ── COMMENTS ── */
.comments-section {
  border-top: 1px solid var(--border-dim);
  padding: 56px 0 80px;
}
.cmt-header { margin-bottom: 28px; }
.cmt-title {
  font-family: var(--font-display); font-weight: 600;
  font-size: 20px; color: var(--text-primary);
}
.cmt-count {
  font-family: var(--font-data); font-size: 13px;
  color: var(--text-muted); font-weight: 400;
}

.cmt-list { display: flex; flex-direction: column; gap: 24px; margin-bottom: 40px; }

.cmt-item { display: flex; gap: 12px; }
.cmt-item.reply { margin-top: 12px; }

.cmt-avatar {
  width: 36px; height: 36px; flex-shrink: 0;
  background: var(--bg-surface);
  border: 1px solid var(--border-card);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-display); font-weight: 700;
  font-size: 15px; color: var(--olive, #8ca050);
}
.cmt-avatar.sm { width: 28px; height: 28px; font-size: 12px; }

.cmt-body { flex: 1; min-width: 0; }
.cmt-meta { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; }
.cmt-author { font-weight: 600; font-size: 14px; color: var(--text-primary); }
.cmt-date { font-family: var(--font-data); font-size: 11px; color: var(--text-muted); }
.cmt-text {
  font-family: var(--font-thai); font-size: 14.5px; line-height: 1.7;
  color: var(--text-secondary); word-break: break-word; white-space: pre-wrap;
  margin-bottom: 8px;
}
.cmt-reply-btn {
  background: none; border: none; cursor: pointer;
  font-size: 11px; color: var(--text-muted); letter-spacing: 0.04em;
  padding: 0; transition: color 0.15s;
}
.cmt-reply-btn:hover { color: var(--olive, #8ca050); }

.reply-list {
  margin-top: 12px; padding-top: 12px;
  border-top: 1px solid var(--border-dim);
  display: flex; flex-direction: column; gap: 16px;
}
.reply-form-wrap {
  margin-top: 14px; padding: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-card);
  border-radius: 6px;
}

.cmt-empty {
  font-family: var(--font-data); font-size: 12px;
  color: var(--text-muted); padding: 20px 0;
}

.cmt-form-wrap {
  margin-top: 40px; padding-top: 32px;
  border-top: 1px solid var(--border-card);
}
.cmt-form-title {
  font-family: var(--font-display); font-weight: 600;
  font-size: 17px; color: var(--text-primary); margin-bottom: 18px;
}

/* ── RESPONSIVE ── */
@media (max-width: 900px) { .nav-links { display: none; } }
@media (max-width: 640px) {
  .site-nav { padding: 0 16px; }
  .post-wrap { padding: 32px 16px 64px; }
  .post-nav { flex-direction: column; }
  .nav-next { text-align: left; margin-left: 0; }
}
</style>
