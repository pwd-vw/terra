<template>
  <div class="admin-page">

    <!-- ── LOGIN ──────────────────────────────────────── -->
    <div v-if="!authed" class="login-screen">
      <div class="login-card">
        <div class="login-brand">TERRA<sup>admin</sup></div>
        <p class="login-sub">Content Management</p>
        <form @submit.prevent="login" class="login-form">
          <label class="field-label">Admin Password</label>
          <input
            v-model="password"
            type="password"
            class="field-input"
            placeholder="••••••••"
            autocomplete="current-password"
            required
          />
          <p v-if="loginErr" class="login-err">{{ loginErr }}</p>
          <button type="submit" class="btn-primary" :disabled="logging">
            {{ logging ? 'กำลังเข้าสู่ระบบ…' : 'Login' }}
          </button>
        </form>
      </div>
    </div>

    <!-- ── MAIN ───────────────────────────────────────── -->
    <template v-else>
      <!-- sticky header -->
      <header class="adm-header">
        <span class="adm-brand">TERRA<sup>admin</sup></span>
        <div class="adm-header-right">
          <span class="adm-user">admin</span>
          <button class="btn-logout" @click="logout">ออกจากระบบ</button>
        </div>
      </header>

      <!-- main content area -->
      <main class="adm-main">

        <!-- ── POSTS TAB ─────────────────────────────── -->
        <section v-if="tab === 'posts' && !editingPost">
          <div class="section-head">
            <div>
              <div class="sec-label">BLOG POSTS</div>
              <p class="sec-hint">{{ adminPosts.length }} posts in D1 · static posts.ts แสดงแยกต่างหากบน public blog</p>
            </div>
            <button class="btn-primary" @click="openNewPost">+ New Post</button>
          </div>

          <div v-if="postsLoading" class="loading">กำลังโหลด…</div>
          <div v-else-if="adminPosts.length === 0" class="empty-state">
            <p>ยังไม่มีบทความใน D1</p>
            <p class="empty-hint">กด "+ New Post" เพื่อเริ่มเขียนบทความแรก</p>
          </div>
          <div v-else class="post-list">
            <div v-for="p in adminPosts" :key="p.id" class="post-row">
              <div class="post-row-info">
                <span class="track-badge" :class="p.track || 'field'">{{ p.track || 'field' }}</span>
                <div class="post-row-title">{{ p.title }}</div>
                <div class="post-row-meta">{{ p.slug }} · {{ p.date }}</div>
              </div>
              <div class="post-row-actions">
                <span class="post-status" :class="{ unpub: !p.published }">
                  {{ p.published ? 'Live' : 'Draft' }}
                </span>
                <a :href="`/blog/${p.slug}`" target="_blank" class="btn-icon" title="ดูบทความ">🔗</a>
                <button class="btn-icon" @click="openEdit(p)" title="Edit" :disabled="editLoading">✏️</button>
                <button class="btn-icon danger" @click="deletePost(p)" title="Delete">🗑</button>
              </div>
            </div>
          </div>
        </section>

        <!-- ── POST EDITOR ───────────────────────────── -->
        <section v-if="tab === 'posts' && editingPost" class="editor-section">
          <div class="editor-head">
            <button class="btn-back" @click="cancelEdit">← กลับ</button>
            <span class="editor-title">{{ editingPost.id ? 'Edit Post' : 'New Post' }}</span>
            <button class="btn-primary" @click="savePost" :disabled="saving">
              {{ saving ? 'กำลังบันทึก…' : 'Save' }}
            </button>
          </div>
          <div v-if="saveErr" class="save-err">{{ saveErr }}</div>

          <div class="editor-form">
            <!-- Row 1: Track + Difficulty -->
            <div class="form-row two-col">
              <div class="form-field">
                <label class="field-label">Track</label>
                <select v-model="editingPost.track" class="field-input">
                  <option value="">field (ไม่มี track)</option>
                  <option value="kit">kit — Build Log (แกะกล่อง ติดตั้ง ทดสอบฮาร์ดแวร์)</option>
                  <option value="model">model — AI Lab (dataset, accuracy, IoT farm)</option>
                  <option value="field">field — Field Application (sensor data จากพื้นที่จริง)</option>
                </select>
              </div>
              <div class="form-field">
                <label class="field-label">Difficulty</label>
                <div class="diff-group">
                  <button
                    v-for="d in [1,2,3,4]" :key="d"
                    type="button"
                    class="diff-btn"
                    :class="{ active: editingPost.difficulty === d, [`d${d}`]: true }"
                    @click="editingPost.difficulty = d"
                  >{{ d }}</button>
                </div>
              </div>
            </div>

            <!-- Slug + Phase + Sprint -->
            <div class="form-row two-col">
              <div class="form-field">
                <label class="field-label">Slug <span class="field-hint">เช่น kit/ep05-mqtt หรือ model/exp01-dataset</span></label>
                <input v-model="editingPost.slug" class="field-input mono" placeholder="kit/ep05-mqtt" />
                <span class="slug-preview">/blog/{{ editingPost.slug || 'slug' }}</span>
              </div>
              <div class="form-field">
                <label class="field-label">Date</label>
                <input v-model="editingPost.date" type="date" class="field-input" />
              </div>
            </div>

            <div class="form-row two-col">
              <div class="form-field">
                <label class="field-label">Phase</label>
                <input v-model="editingPost.phase" class="field-input" placeholder="Phase 0" />
              </div>
              <div class="form-field">
                <label class="field-label">Sprint</label>
                <input v-model="editingPost.sprint" class="field-input" placeholder="S1" />
              </div>
            </div>

            <!-- Titles -->
            <div class="form-field">
              <label class="field-label">Title (EN)</label>
              <input v-model="editingPost.title" class="field-input" placeholder="EP05: MQTT Publisher" />
            </div>
            <div class="form-field">
              <label class="field-label">Title TH</label>
              <input v-model="editingPost.titleTh" class="field-input" placeholder="ส่งข้อมูล Sensor ผ่าน MQTT" />
            </div>

            <!-- Excerpt -->
            <div class="form-field">
              <label class="field-label">Excerpt</label>
              <textarea v-model="editingPost.excerpt" class="field-input" rows="3" placeholder="สรุปสั้น ๆ ของบทความ (แสดงใน Blog listing)" />
            </div>

            <!-- Cover Image -->
            <div class="form-field">
              <label class="field-label">Cover Image URL <span class="field-hint">ใช้ URL จาก Media Library หรือ asset.bs4u-tech.com</span></label>
              <div class="cover-input-row">
                <input v-model="editingPost.coverImage" class="field-input mono" placeholder="https://asset.bs4u-tech.com/terra/kit/ep05/cover.webp" />
                <button v-if="editingPost.coverImage" type="button" class="btn-icon" @click="editingPost.coverImage = ''">✕</button>
              </div>
              <div v-if="editingPost.coverImage" class="cover-preview">
                <img :src="editingPost.coverImage" alt="cover preview" class="cover-thumb" @error="(e) => (e.target as HTMLImageElement).style.display='none'" />
              </div>
            </div>

            <!-- Tags -->
            <div class="form-field">
              <label class="field-label">Tags <span class="field-hint">คั่นด้วยจุลภาค</span></label>
              <input v-model="tagsInput" class="field-input" placeholder="ESP32, Rust, MQTT, IoT" />
            </div>

            <!-- SEO -->
            <details class="seo-section">
              <summary class="field-label seo-summary">SEO / GEO Optimization <span class="field-hint">สำหรับ Google, AI Search (Perplexity, ChatGPT)</span></summary>
              <div class="seo-fields">
                <div class="form-field">
                  <label class="field-label">
                    SEO Title
                    <span class="field-hint">ปล่อยว่าง = ใช้ Title อัตโนมัติ</span>
                    <span class="char-count" :class="{ warn: editingPost.seoTitle.length > 60 }">
                      {{ editingPost.seoTitle.length }}/60
                    </span>
                  </label>
                  <input
                    v-model="editingPost.seoTitle"
                    class="field-input"
                    placeholder="EP01: ESP32-S3 + Rust — ติดตั้ง Toolchain | TERRA"
                    maxlength="120"
                  />
                  <div class="seo-preview-title" v-if="editingPost.seoTitle || editingPost.title">
                    {{ editingPost.seoTitle || (editingPost.title + ' | TERRA by PWD Vision Works') }}
                  </div>
                </div>
                <div class="form-field">
                  <label class="field-label">
                    Meta Description
                    <span class="field-hint">ปล่อยว่าง = ใช้ Excerpt อัตโนมัติ</span>
                    <span class="char-count" :class="{ warn: editingPost.seoDescription.length > 160 }">
                      {{ editingPost.seoDescription.length }}/160
                    </span>
                  </label>
                  <textarea
                    v-model="editingPost.seoDescription"
                    class="field-input"
                    rows="3"
                    placeholder="สรุปบทความ ≤160 ตัวอักษร — แสดงใน Google snippet และ AI search results"
                    maxlength="320"
                  />
                  <div class="seo-autofill-row">
                    <button type="button" class="btn-ghost sm" @click="editingPost.seoDescription = editingPost.excerpt.slice(0, 160)">
                      ← จาก Excerpt
                    </button>
                  </div>
                </div>
              </div>
            </details>

            <!-- Content -->
            <div class="form-field">
              <label class="field-label">Content (Markdown)</label>
              <div class="md-toolbar">
                <button type="button" class="md-btn" @click="insertMd('**', '**')">B</button>
                <button type="button" class="md-btn" @click="insertMd('`', '`')">code</button>
                <button type="button" class="md-btn" @click="insertMd('\n```rust\n', '\n```\n')">block</button>
                <button type="button" class="md-btn" @click="insertMd('## ', '')">H2</button>
                <button type="button" class="md-btn" @click="insertMd('### ', '')">H3</button>
                <button type="button" class="md-btn" @click="insertMd('- ', '')">list</button>
              </div>
              <textarea
                ref="contentTextarea"
                v-model="editingPost.content"
                class="field-input mono content-area"
                rows="20"
                placeholder="## เริ่มต้น&#10;&#10;เขียน Markdown ที่นี่…"
              />
            </div>

            <!-- Products (JSON) -->
            <details class="products-section">
              <summary class="field-label">Products (อุปกรณ์ที่ใช้ในบทความ)</summary>
              <div class="products-list">
                <div v-for="(prod, i) in editingPost.products" :key="i" class="product-row">
                  <input v-model="prod.name" class="field-input" placeholder="ชื่ออุปกรณ์" />
                  <input v-model="prod.url"  class="field-input" placeholder="https://..." />
                  <button type="button" class="btn-icon danger" @click="removeProduct(i)">✕</button>
                </div>
                <button type="button" class="btn-ghost" @click="addProduct">+ เพิ่มอุปกรณ์</button>
              </div>
            </details>

            <!-- Published toggle -->
            <div class="form-field publish-row">
              <label class="toggle-label">
                <input v-model="editingPost.published" type="checkbox" class="toggle-check" />
                <span class="toggle-text">Published (แสดงบน public blog)</span>
              </label>
            </div>
          </div>
        </section>

        <!-- ── UPLOAD TAB ─────────────────────────────── -->
        <section v-if="tab === 'upload'" class="upload-section">
          <div class="sec-label">UPLOAD IMAGE TO R2</div>
          <p class="sec-hint">JPG/PNG → แปลงเป็น WebP อัตโนมัติ · SVG/GIF เก็บไฟล์เดิม · max 10 MB · เก็บใน pwd-bucket/terra/</p>

          <!-- File picker -->
          <div class="drop-zone" :class="{ 'has-file': uploadFile || converting }" @click="!converting && triggerFilePick()">
            <input ref="fileInput" type="file" accept="image/*" capture="environment" class="file-input-hidden" @change="onFileChange" />

            <!-- Empty state -->
            <div v-if="!uploadFile && !converting" class="drop-inner">
              <div class="drop-icon">📷</div>
              <div class="drop-text">แตะเพื่อเลือกรูป / เปิดกล้อง</div>
              <div class="drop-hint">JPG, PNG → WebP · SVG, GIF → เดิม</div>
            </div>

            <!-- Converting spinner -->
            <div v-else-if="converting" class="drop-inner converting-state">
              <div class="converting-spinner"></div>
              <div class="drop-text">กำลังแปลงเป็น WebP…</div>
            </div>

            <!-- File preview -->
            <div v-else class="file-preview">
              <img :src="uploadPreview" class="preview-img" alt="preview" />
              <div class="preview-info">
                <div class="preview-name">{{ uploadFile!.name }}</div>
                <div v-if="conversionInfo" class="conv-badge">{{ conversionInfo }}</div>
                <div v-else class="preview-size">{{ fmtSize(uploadFile!.size) }}</div>
              </div>
              <button type="button" class="btn-icon" @click.stop="clearFile">✕</button>
            </div>
          </div>

          <!-- Upload fields -->
          <div class="form-row two-col">
            <div class="form-field">
              <label class="field-label">Track</label>
              <select v-model="uploadTrack" class="field-input">
                <option value="kit">kit — Build Log</option>
                <option value="model">model — AI Lab</option>
                <option value="field">field — Field Application</option>
              </select>
            </div>
            <div class="form-field">
              <label class="field-label">Episode Slug <span class="field-hint">เช่น ep05-mqtt</span></label>
              <input v-model="uploadSlug" class="field-input mono" placeholder="ep05-mqtt" />
            </div>
          </div>
          <div class="form-row two-col">
            <div class="form-field">
              <label class="field-label">
                Filename <span class="field-hint">ไม่ต้องใส่ extension</span>
              </label>
              <input v-model="uploadName" class="field-input mono" placeholder="wiring-diagram" />
            </div>
            <div class="form-field">
              <label class="field-label">Alt Text <span class="field-hint">คำอธิบายภาพ (SEO + accessibility)</span></label>
              <input v-model="uploadAltText" class="field-input" placeholder="วงจรต่อ DHT11 กับ ESP32-S3" />
            </div>
          </div>

          <button class="btn-primary upload-btn" @click="uploadImage" :disabled="!uploadFile || uploading || converting">
            {{ uploading ? 'กำลัง upload…' : converting ? 'กำลังแปลงไฟล์…' : 'Upload ไปยัง R2' }}
          </button>

          <!-- Result -->
          <div v-if="uploadResult" class="upload-result">
            <div class="result-label">✅ Upload สำเร็จ</div>

            <div class="result-field">
              <label class="field-label">URL</label>
              <div class="copy-row">
                <input :value="uploadResult.url" readonly class="field-input mono" />
                <button class="btn-copy" @click="copy(uploadResult.url)">{{ copied === 'url' ? '✓' : 'Copy' }}</button>
              </div>
            </div>

            <div class="result-field">
              <label class="field-label">Markdown</label>
              <div class="copy-row">
                <input :value="uploadResult.markdown" readonly class="field-input mono" />
                <button class="btn-copy" @click="copy(uploadResult.markdown, 'md')">{{ copied === 'md' ? '✓' : 'Copy' }}</button>
              </div>
            </div>
          </div>
        </section>

        <!-- ── MEDIA TAB ──────────────────────────────── -->
        <section v-if="tab === 'media'" class="media-section">
          <div class="section-head">
            <div>
              <div class="sec-label">MEDIA LIBRARY — R2</div>
              <p class="sec-hint">pwd-bucket · asset.bs4u-tech.com · {{ mediaItems.length }} files</p>
            </div>
            <button class="btn-primary" @click="loadMedia" :disabled="mediaLoading">
              {{ mediaLoading ? 'Loading…' : '↻ Refresh' }}
            </button>
          </div>

          <!-- Prefix browser -->
          <div class="prefix-row">
            <span class="field-label" style="flex-shrink:0">โฟลเดอร์</span>
            <div class="prefix-chips">
              <button
                v-for="p in knownPrefixes" :key="p.value"
                class="filter-chip"
                :class="{ active: mediaPrefix === p.value }"
                @click="setPrefix(p.value)"
              >{{ p.label }}</button>
            </div>
            <div class="prefix-custom-row">
              <input
                v-model="mediaPrefixInput"
                class="field-input mono prefix-input"
                placeholder="custom prefix…"
                @keydown.enter="setPrefix(mediaPrefixInput)"
              />
              <button class="btn-ghost sm" @click="setPrefix(mediaPrefixInput)">Browse</button>
            </div>
          </div>

          <!-- Track filter chips -->
          <div class="media-filters">
            <button
              v-for="f in mediaFilters" :key="f"
              class="filter-chip"
              :class="{ active: mediaFilterActive === f }"
              @click="mediaFilterActive = f"
            >{{ f === 'all' ? 'ทั้งหมด' : f }}</button>
          </div>

          <div v-if="mediaLoading" class="loading">กำลังโหลดรายการไฟล์…</div>
          <div v-else-if="filteredMedia.length === 0" class="empty-state">
            <p>{{ mediaItems.length === 0 ? 'ยังไม่มีไฟล์ใน R2' : 'ไม่มีไฟล์ใน track นี้' }}</p>
          </div>
          <div v-else class="media-grid">
            <div v-for="item in filteredMedia" :key="item.key" class="media-card">
              <!-- Thumbnail -->
              <div class="media-thumb">
                <img :src="item.url" :alt="item.name" loading="lazy" @error="onImgError" />
              </div>
              <!-- Info -->
              <div class="media-info">
                <div class="media-filename">{{ item.filename }}</div>
                <div class="media-meta">
                  <span class="track-badge" :class="item.track">{{ item.track }}</span>
                  <span class="media-slug">{{ item.slug }}</span>
                  <span class="media-size">{{ fmtSize(item.size) }}</span>
                </div>
                <!-- URL row -->
                <div class="media-row">
                  <span class="media-row-label">URL</span>
                  <div class="copy-row">
                    <input :value="item.url" readonly class="field-input mono media-url-input" />
                    <button class="btn-copy" @click="copy(item.url, item.key + '_url')">
                      {{ copied === item.key + '_url' ? '✓' : 'Copy' }}
                    </button>
                  </div>
                </div>
                <!-- Markdown row -->
                <div class="media-row">
                  <span class="media-row-label">MD</span>
                  <div class="copy-row">
                    <input :value="item.markdown" readonly class="field-input mono media-url-input" />
                    <button class="btn-copy" @click="copy(item.markdown, item.key + '_md')">
                      {{ copied === item.key + '_md' ? '✓' : 'Copy' }}
                    </button>
                  </div>
                </div>
                <!-- Set as cover -->
                <div v-if="editingPost" class="media-row">
                  <button
                    class="btn-set-cover"
                    :class="{ active: editingPost.coverImage === item.url }"
                    @click="editingPost.coverImage = item.url; switchTab('posts')"
                  >
                    {{ editingPost.coverImage === item.url ? '✓ ใช้เป็นภาพปกอยู่แล้ว' : '🖼 ตั้งเป็นภาพปก' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Load more -->
          <div v-if="mediaCursor" class="load-more-row">
            <button class="btn-ghost" @click="loadMore" :disabled="mediaLoading">Load more…</button>
          </div>
        </section>

        <!-- ── COMMENTS TAB ──────────────────────────────── -->
        <section v-if="tab === 'comments'" class="comments-mod-section">
          <div class="section-head">
            <div>
              <div class="sec-label">COMMENT MODERATION</div>
              <p class="sec-hint">รีวิวและอนุมัติความเห็นจากผู้อ่าน · pending: {{ pendingCount }}</p>
            </div>
            <button class="btn-primary" @click="loadComments" :disabled="cmtLoading">
              {{ cmtLoading ? 'Loading…' : '↻ Refresh' }}
            </button>
          </div>

          <!-- Status filter -->
          <div class="cmt-status-tabs">
            <button
              v-for="s in (['pending','approved','rejected'] as const)" :key="s"
              class="filter-chip" :class="{ active: cmtStatus === s }"
              @click="cmtStatus = s"
            >{{ s === 'pending' ? `รอตรวจสอบ (${pendingCount})` : s === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธแล้ว' }}</button>
          </div>

          <div v-if="cmtLoading" class="loading">กำลังโหลด…</div>
          <div v-else-if="adminComments.length === 0" class="empty-state">ไม่มีความเห็นในสถานะนี้</div>
          <div v-else class="cmt-mod-list">
            <div v-for="c in adminComments" :key="c.id" class="cmt-mod-card">
              <div class="cmt-mod-head">
                <span class="cmt-mod-author">{{ c.author }}</span>
                <a :href="`/blog/${c.post_slug}`" target="_blank" class="cmt-mod-slug">{{ c.post_slug }}</a>
                <span v-if="c.parent_id" class="cmt-mod-badge reply">reply</span>
                <span class="cmt-mod-score" :class="{ warn: c.spam_score > 30 }">score {{ c.spam_score }}</span>
                <span class="cmt-mod-date">{{ fmtCmtDate(c.created_at) }}</span>
              </div>
              <p class="cmt-mod-content">{{ c.content }}</p>
              <div class="cmt-mod-actions">
                <button v-if="c.approved !== 1" class="btn-approve" @click="moderateComment(c.id, 1)">✓ อนุมัติ</button>
                <button v-if="c.approved !== 2" class="btn-reject"  @click="moderateComment(c.id, 2)">✕ ปฏิเสธ</button>
                <button class="btn-icon danger" @click="deleteComment(c.id)">🗑 ลบ</button>
              </div>
            </div>
          </div>
        </section>

      </main>

      <!-- bottom tab bar -->
      <nav class="tab-bar">
        <button class="tab-btn" :class="{ active: tab === 'posts' }" @click="switchTab('posts')">
          <span class="tab-icon">📝</span>
          <span class="tab-label">Posts</span>
        </button>
        <button class="tab-btn" :class="{ active: tab === 'upload' }" @click="switchTab('upload')">
          <span class="tab-icon">📷</span>
          <span class="tab-label">Upload</span>
        </button>
        <button class="tab-btn" :class="{ active: tab === 'media' }" @click="switchTab('media')">
          <span class="tab-icon">🗂</span>
          <span class="tab-label">Media</span>
        </button>
        <button class="tab-btn" :class="{ active: tab === 'comments' }" @click="switchTab('comments')">
          <span class="tab-icon">💬</span>
          <span class="tab-label">Comments<span v-if="pendingCount" class="tab-badge">{{ pendingCount }}</span></span>
        </button>
      </nav>
    </template>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

// ── Types ─────────────────────────────────────────────────

interface AdminPost {
  id?: number
  slug: string
  track: string
  phase: string
  sprint: string
  title: string
  titleTh: string
  date: string
  difficulty: number
  excerpt: string
  coverImage: string
  seoTitle: string
  seoDescription: string
  content: string
  tags: string[]
  products: { name: string; url: string }[]
  published: boolean
}

interface UploadResult { url: string; markdown: string }

// ── Auth ──────────────────────────────────────────────────

const authed   = ref(!!localStorage.getItem('terra_token'))
const password = ref('')
const logging  = ref(false)
const loginErr = ref('')

async function login() {
  logging.value = true
  loginErr.value = ''
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password.value }),
    })
    if (!res.ok) { loginErr.value = 'รหัสผ่านไม่ถูกต้อง'; return }
    const { token } = await res.json() as { token: string }
    localStorage.setItem('terra_token', token)
    authed.value = true
    password.value = ''
    loadPosts()
  } catch { loginErr.value = 'เชื่อมต่อ server ไม่ได้' }
  finally { logging.value = false }
}

function logout() {
  localStorage.removeItem('terra_token')
  authed.value = false
}

function token(): string {
  return localStorage.getItem('terra_token') ?? ''
}

async function api(path: string, opts: RequestInit = {}): Promise<Response> {
  return fetch(`/api/admin${path}`, {
    ...opts,
    headers: { 'Authorization': `Bearer ${token()}`, ...opts.headers as Record<string, string> },
  })
}

// ── Media ─────────────────────────────────────────────────

interface MediaItem {
  key: string; url: string; track: string; slug: string
  filename: string; name: string; size: number; markdown: string
}

const mediaItems        = ref<MediaItem[]>([])
const mediaLoading      = ref(false)
const mediaCursor       = ref<string | undefined>(undefined)
const mediaFilterActive = ref('all')
const mediaPrefix       = ref('terra/')
const mediaPrefixInput  = ref('')

const knownPrefixes = [
  { label: 'TERRA (terra/)',  value: 'terra/' },
  { label: 'ทั้งหมด (all)',    value: '' },
]

const mediaFilters = computed(() => {
  const tracks = new Set(mediaItems.value.map(i => i.track))
  return ['all', ...tracks]
})
const filteredMedia = computed(() =>
  mediaFilterActive.value === 'all'
    ? mediaItems.value
    : mediaItems.value.filter(i => i.track === mediaFilterActive.value)
)

function setPrefix(p: string) {
  mediaPrefix.value = p
  mediaPrefixInput.value = p
  mediaFilterActive.value = 'all'
  loadMedia()
}

async function loadMedia() {
  mediaLoading.value = true
  mediaItems.value = []
  mediaCursor.value = undefined
  try {
    const params = new URLSearchParams()
    if (mediaPrefix.value) params.set('prefix', mediaPrefix.value)
    const res = await api(`/media${params.size ? '?' + params : ''}`)
    if (!res.ok) return
    const data = await res.json() as { items: MediaItem[]; truncated: boolean; cursor?: string }
    mediaItems.value = data.items
    mediaCursor.value = data.truncated ? data.cursor : undefined
  } finally { mediaLoading.value = false }
}

async function loadMore() {
  if (!mediaCursor.value) return
  mediaLoading.value = true
  try {
    const params = new URLSearchParams({ cursor: mediaCursor.value })
    if (mediaPrefix.value) params.set('prefix', mediaPrefix.value)
    const res = await api(`/media?${params}`)
    if (!res.ok) return
    const data = await res.json() as { items: MediaItem[]; truncated: boolean; cursor?: string }
    mediaItems.value.push(...data.items)
    mediaCursor.value = data.truncated ? data.cursor : undefined
  } finally { mediaLoading.value = false }
}

function onImgError(e: Event) {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
  const parent = img.parentElement
  if (parent) {
    const placeholder = document.createElement('div')
    placeholder.className = 'thumb-placeholder'
    placeholder.textContent = '🖼'
    parent.appendChild(placeholder)
  }
}

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

// ── Tab state ─────────────────────────────────────────────

type Tab = 'posts' | 'upload' | 'media' | 'comments'
const tab = ref<Tab>('posts')

function switchTab(t: Tab) {
  tab.value = t
  if (t === 'posts' && editingPost.value) cancelEdit()
  if (t === 'media' && mediaItems.value.length === 0) loadMedia()
  if (t === 'comments' && adminComments.value.length === 0) loadComments()
}

// ── Admin Comments ────────────────────────────────────

interface AdminComment {
  id: number; post_slug: string; parent_id: number | null
  author: string; content: string; approved: number; spam_score: number; created_at: string
}

const adminComments   = ref<AdminComment[]>([])
const cmtStatus       = ref<'pending' | 'approved' | 'rejected'>('pending')
const cmtLoading      = ref(false)
const pendingCount    = ref(0)

async function loadComments() {
  cmtLoading.value = true
  try {
    const res = await api(`/comments?status=${cmtStatus.value}`)
    if (res.ok) adminComments.value = await res.json()
  } finally { cmtLoading.value = false }
}

async function loadPendingCount() {
  try {
    const res = await api('/comments/pending-count')
    if (res.ok) pendingCount.value = (await res.json()).count ?? 0
  } catch {}
}

async function moderateComment(id: number, approved: number) {
  await api(`/comments/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ approved }) })
  adminComments.value = adminComments.value.filter(c => c.id !== id)
  if (approved === 1 || approved === 2) pendingCount.value = Math.max(0, pendingCount.value - 1)
}

async function deleteComment(id: number) {
  if (!confirm('ลบความเห็นนี้?')) return
  await api(`/comments/${id}`, { method: 'DELETE' })
  adminComments.value = adminComments.value.filter(c => c.id !== id)
}

function fmtCmtDate(iso: string) {
  try { return new Date(iso).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) } catch { return iso }
}

watch(cmtStatus, () => { adminComments.value = []; loadComments() })

// ── Posts ─────────────────────────────────────────────────

const adminPosts   = ref<AdminPost[]>([])
const postsLoading = ref(false)

async function loadPosts() {
  postsLoading.value = true
  try {
    const res = await api('/posts')
    if (res.status === 401) { logout(); return }
    adminPosts.value = await res.json()
  } finally { postsLoading.value = false }
}

// ── Editor ────────────────────────────────────────────────

const editingPost     = ref<AdminPost | null>(null)
const editLoading     = ref(false)
const saving          = ref(false)
const saveErr         = ref('')
const tagsInput       = ref('')
const contentTextarea = ref<HTMLTextAreaElement | null>(null)

function openNewPost() {
  editingPost.value = {
    slug: '', track: '', phase: 'Phase 0', sprint: 'S1',
    title: '', titleTh: '', date: new Date().toISOString().slice(0, 10),
    difficulty: 2, excerpt: '', coverImage: '', seoTitle: '', seoDescription: '', content: '', tags: [], products: [], published: true,
  }
  tagsInput.value = ''
}

async function openEdit(p: AdminPost) {
  editLoading.value = true
  try {
    const res = await api(`/posts/${p.id}`)
    const full: AdminPost = res.ok ? await res.json() : p
    editingPost.value = { ...full, tags: [...(full.tags ?? [])], products: (full.products ?? []).map(x => ({ ...x })) }
    tagsInput.value = (full.tags ?? []).join(', ')
  } finally { editLoading.value = false }
}

function cancelEdit() { editingPost.value = null; saveErr.value = '' }

async function savePost() {
  if (!editingPost.value) return
  saveErr.value = ''
  saving.value = true

  const ep = { ...editingPost.value }
  ep.track = ep.track || ''
  ep.tags = tagsInput.value.split(',').map(t => t.trim()).filter(Boolean)

  const isNew = !ep.id
  const res = await api(isNew ? '/posts' : `/posts/${ep.id}`, {
    method: isNew ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ep),
  })

  saving.value = false
  if (!res.ok) { saveErr.value = `บันทึกไม่สำเร็จ (${res.status})`; return }
  await loadPosts()
  cancelEdit()
}

async function deletePost(p: AdminPost) {
  if (!confirm(`ลบ "${p.title}" ?`)) return
  await api(`/posts/${p.id}`, { method: 'DELETE' })
  await loadPosts()
}

function addProduct()         { editingPost.value?.products.push({ name: '', url: '' }) }
function removeProduct(i: number) { editingPost.value?.products.splice(i, 1) }

// Markdown toolbar insertion
function insertMd(before: string, after: string) {
  const el = contentTextarea.value
  if (!el || !editingPost.value) return
  const start = el.selectionStart
  const end   = el.selectionEnd
  const text  = editingPost.value.content
  const selected = text.slice(start, end) || 'text'
  editingPost.value.content = text.slice(0, start) + before + selected + after + text.slice(end)
}

// ── Upload ────────────────────────────────────────────────

const fileInput      = ref<HTMLInputElement | null>(null)
const uploadFile     = ref<File | null>(null)
const uploadPreview  = ref('')
const uploadTrack    = ref('kit')
const uploadSlug     = ref('')
const uploadName     = ref('')
const uploadAltText  = ref('')
const uploading      = ref(false)
const converting     = ref(false)
const conversionInfo = ref('')
const uploadResult   = ref<UploadResult | null>(null)
const copied         = ref('')

function triggerFilePick() { fileInput.value?.click() }

// Returns File converted to WebP, or original File for SVG/GIF
async function convertToWebP(file: File): Promise<File> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (ext === 'svg' || ext === 'gif') return file

  return new Promise((resolve) => {
    const img = new Image()
    const blobUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(blobUrl)
      const canvas = document.createElement('canvas')
      canvas.width  = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) { resolve(file); return }
      ctx.drawImage(img, 0, 0)
      canvas.toBlob((blob) => {
        if (!blob) { resolve(file); return }
        const webpName = file.name.replace(/\.[^.]+$/, '.webp')
        resolve(new File([blob], webpName, { type: 'image/webp' }))
      }, 'image/webp', 0.88)
    }
    img.onerror = () => { URL.revokeObjectURL(blobUrl); resolve(file) }
    img.src = blobUrl
  })
}

async function onFileChange(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0] ?? null
  if (!f) return

  // Show preview from original immediately
  uploadPreview.value = URL.createObjectURL(f)
  uploadFile.value = null
  uploadResult.value = null
  conversionInfo.value = ''
  if (!uploadName.value) {
    uploadName.value = f.name.replace(/\.[^.]+$/, '').replace(/\s+/g, '-')
  }

  const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
  const skipConvert = ext === 'svg' || ext === 'gif'

  if (skipConvert) {
    uploadFile.value = f
    conversionInfo.value = ext === 'svg' ? 'SVG — เก็บเป็น vector' : 'GIF — เก็บ animation'
    return
  }

  converting.value = true
  try {
    const converted = await convertToWebP(f)
    uploadFile.value = converted
    if (converted.type === 'image/webp' && converted.size !== f.size) {
      const saved = Math.round((1 - converted.size / f.size) * 100)
      const arrow = saved > 0 ? `−${saved}%` : `+${Math.abs(saved)}%`
      conversionInfo.value = `${ext.toUpperCase()} → WebP · ${fmtSize(f.size)} → ${fmtSize(converted.size)} (${arrow})`
    } else {
      conversionInfo.value = `WebP · ${fmtSize(converted.size)}`
    }
  } catch {
    uploadFile.value = f
    conversionInfo.value = ''
  } finally {
    converting.value = false
  }
}

function clearFile() {
  uploadFile.value = null
  uploadPreview.value = ''
  conversionInfo.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

async function uploadImage() {
  if (!uploadFile.value) return
  uploading.value = true
  uploadResult.value = null
  try {
    const form = new FormData()
    form.append('file',    uploadFile.value)
    form.append('track',   uploadTrack.value)
    form.append('slug',    uploadSlug.value || 'misc')
    form.append('name',    uploadName.value || 'image')
    form.append('altText', uploadAltText.value)
    const res = await api('/upload', { method: 'POST', body: form })
    if (!res.ok) { alert(`Upload ล้มเหลว (${res.status})`); return }
    uploadResult.value = await res.json()
  } finally { uploading.value = false }
}

async function copy(text: string, key = 'url') {
  await navigator.clipboard.writeText(text)
  copied.value = key
  setTimeout(() => { copied.value = '' }, 2000)
}

// ── Init ──────────────────────────────────────────────────

onMounted(() => { if (authed.value) { loadPosts(); loadPendingCount() } })
watch(authed, (v) => { if (v) loadPosts() })
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@700;800&family=IBM+Plex+Sans+Thai:wght@400;500;600&display=swap');

/* ─── VARIABLES ─── */
.admin-page {
  --bg:         #080f0a;
  --bg2:        #0d1a10;
  --bg3:        #111f14;
  --panel:      #0f1c12;
  --border:     #1e3322;
  --border2:    #2a4a32;
  --green:      #2dff72;
  --green-dim:  #0f6e2e;
  --green-glow: rgba(45,255,114,0.1);
  --amber:      #ffa500;
  --blue:       #4dc9ff;
  --red:        #ff6b6b;
  --text:       #c8e6cc;
  --text-dim:   #6a9870;
  --text-muted: #3a5540;
  --mono:       'JetBrains Mono', monospace;
  --sans:       'IBM Plex Sans Thai', system-ui, sans-serif;
  --display:    'Syne', system-ui, sans-serif;

  background: var(--bg);
  color: var(--text);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.6;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

/* ─── LOGIN ─── */
.login-screen {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.login-card {
  width: 100%;
  max-width: 360px;
  background: var(--panel);
  border: 1px solid var(--border2);
  border-radius: 8px;
  padding: 32px 28px;
}
.login-brand {
  font-family: var(--display);
  font-size: 28px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.02em;
}
.login-brand sup { font-family: var(--mono); font-size: 11px; color: var(--green); vertical-align: super; }
.login-sub { font-family: var(--mono); font-size: 11px; color: var(--text-dim); margin: 6px 0 24px; }
.login-form { display: flex; flex-direction: column; gap: 14px; }
.login-err { font-family: var(--mono); font-size: 12px; color: var(--red); }

/* ─── HEADER ─── */
.adm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: rgba(8,15,10,.95);
  border-bottom: 1px solid var(--border2);
  position: sticky; top: 0; z-index: 100;
  backdrop-filter: blur(8px);
}
.adm-brand {
  font-family: var(--display); font-size: 15px; font-weight: 800; color: #fff;
}
.adm-brand sup { font-family: var(--mono); font-size: 9px; color: var(--green); vertical-align: super; }
.adm-header-right { display: flex; align-items: center; gap: 12px; }
.adm-user { font-family: var(--mono); font-size: 11px; color: var(--text-dim); }
.btn-logout {
  font-family: var(--mono); font-size: 10px; letter-spacing: 0.1em;
  color: var(--text-muted); background: none; border: 1px solid var(--border2);
  padding: 5px 12px; border-radius: 3px; cursor: pointer; transition: color .2s, border-color .2s;
}
.btn-logout:hover { color: var(--red); border-color: var(--red); }

/* ─── MAIN ─── */
.adm-main {
  flex: 1;
  padding: 20px;
  padding-bottom: 80px; /* room for tab bar */
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
}

/* ─── TAB BAR ─── */
.tab-bar {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  display: flex;
  background: rgba(8,15,10,.97);
  border-top: 1px solid var(--border2);
  z-index: 100;
  backdrop-filter: blur(10px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.tab-btn {
  flex: 1;
  display: flex; flex-direction: column; align-items: center;
  gap: 3px;
  padding: 10px 0 12px;
  background: none; border: none; cursor: pointer;
  color: var(--text-muted); transition: color .2s;
}
.tab-btn.active { color: var(--green); }
.tab-icon { font-size: 20px; line-height: 1; }
.tab-label { font-family: var(--mono); font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; }

/* ─── SECTION HEADERS ─── */
.sec-label {
  font-family: var(--mono); font-size: 10px; letter-spacing: 0.22em;
  text-transform: uppercase; color: var(--green); margin-bottom: 6px;
}
.sec-label::before { content: '▶ '; }
.sec-hint { font-family: var(--mono); font-size: 11px; color: var(--text-muted); }

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

/* ─── BUTTONS ─── */
.btn-primary {
  font-family: var(--mono); font-size: 12px; letter-spacing: 0.08em;
  background: var(--green); color: #020a04; font-weight: 700;
  border: none; padding: 11px 20px; border-radius: 4px;
  cursor: pointer; transition: opacity .2s; white-space: nowrap;
}
.btn-primary:disabled { opacity: .5; cursor: default; }
.btn-primary:not(:disabled):hover { opacity: .85; }

.btn-ghost {
  font-family: var(--mono); font-size: 11px; color: var(--green);
  background: none; border: 1px solid var(--green-dim); padding: 8px 14px; border-radius: 3px;
  cursor: pointer; transition: background .2s;
}
.btn-ghost:hover { background: var(--green-glow); }

.btn-icon {
  background: none; border: none; font-size: 16px; cursor: pointer;
  padding: 6px 8px; border-radius: 3px; line-height: 1;
  transition: background .2s;
}
.btn-icon:hover { background: var(--bg3); }
.btn-icon.danger:hover { background: rgba(255,107,107,.12); }

/* ─── FORM FIELDS ─── */
.field-label {
  display: block;
  font-family: var(--mono); font-size: 10px; letter-spacing: 0.15em;
  text-transform: uppercase; color: var(--text-dim);
  margin-bottom: 6px;
}
.field-hint {
  font-size: 9px; letter-spacing: 0; text-transform: none;
  color: var(--text-muted); margin-left: 6px;
}
.field-input {
  width: 100%;
  background: var(--bg2);
  border: 1px solid var(--border2);
  border-radius: 4px;
  color: var(--text);
  font-family: var(--sans);
  font-size: 14px;
  padding: 11px 13px;
  transition: border-color .2s;
  -webkit-appearance: none;
  appearance: none;
}
.field-input:focus {
  outline: none;
  border-color: var(--green);
  box-shadow: 0 0 0 2px rgba(45,255,114,.12);
}
.field-input.mono { font-family: var(--mono); font-size: 13px; }
textarea.field-input { resize: vertical; }
.content-area { min-height: 320px; line-height: 1.6; }
select.field-input { padding-right: 36px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236a9870' stroke-width='1.5' fill='none'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; }

.form-field { display: flex; flex-direction: column; }
.form-row { display: grid; gap: 14px; }
.two-col { grid-template-columns: 1fr 1fr; }

.editor-form { display: flex; flex-direction: column; gap: 18px; }

.slug-preview { font-family: var(--mono); font-size: 10px; color: var(--text-muted); margin-top: 4px; }

/* ─── DIFFICULTY GROUP ─── */
.diff-group { display: flex; gap: 8px; }
.diff-btn {
  flex: 1; height: 42px; border: 1px solid var(--border2);
  background: var(--bg2); color: var(--text-muted);
  font-family: var(--mono); font-size: 13px; font-weight: 700;
  border-radius: 4px; cursor: pointer; transition: all .15s;
}
.diff-btn.active.d1 { background: rgba(45,255,114,.15); border-color: var(--green); color: var(--green); }
.diff-btn.active.d2 { background: rgba(139,218,52,.15); border-color: #8bda34; color: #8bda34; }
.diff-btn.active.d3 { background: rgba(255,165,0,.15); border-color: var(--amber); color: var(--amber); }
.diff-btn.active.d4 { background: rgba(255,107,107,.15); border-color: var(--red); color: var(--red); }

/* ─── MARKDOWN TOOLBAR ─── */
.md-toolbar {
  display: flex; gap: 6px; flex-wrap: wrap;
  padding: 8px 10px;
  background: var(--bg3);
  border: 1px solid var(--border2);
  border-bottom: none;
  border-radius: 4px 4px 0 0;
}
.md-btn {
  font-family: var(--mono); font-size: 11px; font-weight: 600;
  padding: 4px 10px; border: 1px solid var(--border2);
  background: var(--bg2); color: var(--text-dim);
  border-radius: 3px; cursor: pointer; transition: all .15s;
}
.md-btn:hover { border-color: var(--green); color: var(--green); }
.md-toolbar + .field-input { border-radius: 0 0 4px 4px; }

/* ─── PRODUCTS ─── */
.products-section { margin-top: 4px; }
.products-section summary { cursor: pointer; }
.products-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
.product-row { display: grid; grid-template-columns: 1fr 1fr auto; gap: 8px; align-items: center; }

/* ─── PUBLISH ROW ─── */
.publish-row { flex-direction: row; align-items: center; }
.toggle-label { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.toggle-check { width: 18px; height: 18px; accent-color: var(--green); cursor: pointer; }
.toggle-text { font-family: var(--mono); font-size: 12px; color: var(--text-dim); }

/* ─── POST LIST ─── */
.loading { font-family: var(--mono); font-size: 12px; color: var(--text-muted); padding: 20px 0; }
.empty-state { text-align: center; padding: 40px 0; color: var(--text-muted); font-size: 14px; }
.empty-hint { font-family: var(--mono); font-size: 11px; margin-top: 8px; }

.post-list { display: flex; flex-direction: column; gap: 10px; }
.post-row {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: var(--panel);
  border: 1px solid var(--border2);
  border-radius: 6px;
  transition: border-color .15s;
}
.post-row:hover { border-color: var(--green-dim); }
.post-row-info { flex: 1; min-width: 0; }
.post-row-title { font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.post-row-meta { font-family: var(--mono); font-size: 10px; color: var(--text-muted); margin-top: 3px; }
.post-row-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }

.track-badge {
  font-family: var(--mono); font-size: 9px; letter-spacing: 0.12em;
  text-transform: uppercase; padding: 2px 7px; border-radius: 2px; display: inline-block; margin-bottom: 4px;
}
.track-badge.kit   { background: rgba(45,255,114,.12); color: var(--green); border: 1px solid rgba(45,255,114,.25); }
.track-badge.model { background: rgba(77,201,255,.12); color: var(--blue);  border: 1px solid rgba(77,201,255,.25); }
.track-badge.field { background: rgba(255,165,0,.12);  color: var(--amber); border: 1px solid rgba(255,165,0,.25); }

.post-status {
  font-family: var(--mono); font-size: 9px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--green);
}
.post-status.unpub { color: var(--text-muted); }

/* ─── EDITOR ─── */
.editor-section {}
.editor-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 20px; gap: 12px;
}
.btn-back {
  font-family: var(--mono); font-size: 12px; color: var(--text-dim);
  background: none; border: none; cursor: pointer; padding: 0;
}
.btn-back:hover { color: var(--green); }
.editor-title { font-family: var(--display); font-weight: 700; color: #fff; flex: 1; }
.save-err { font-family: var(--mono); font-size: 12px; color: var(--red); margin-bottom: 12px; }

/* ─── UPLOAD ─── */
.upload-section { display: flex; flex-direction: column; gap: 18px; }
.drop-zone {
  border: 2px dashed var(--border2);
  border-radius: 8px;
  cursor: pointer;
  transition: border-color .2s, background .2s;
  overflow: hidden;
}
.drop-zone:hover, .drop-zone.has-file { border-color: var(--green); background: var(--green-glow); }
.drop-inner { padding: 36px 20px; text-align: center; }
.drop-icon { font-size: 36px; margin-bottom: 10px; }
.drop-text { font-weight: 600; color: #fff; margin-bottom: 6px; }
.drop-hint { font-family: var(--mono); font-size: 11px; color: var(--text-muted); }
.file-input-hidden { display: none; }

.file-preview {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 16px;
}
.preview-img { width: 72px; height: 72px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border2); }
.preview-info { flex: 1; }
.preview-name { color: #fff; font-size: 14px; word-break: break-all; }
.preview-size { font-family: var(--mono); font-size: 11px; color: var(--text-muted); margin-top: 3px; }

.upload-btn { width: 100%; }

.upload-result {
  background: var(--panel);
  border: 1px solid var(--border2);
  border-left: 3px solid var(--green);
  border-radius: 4px;
  padding: 16px;
  display: flex; flex-direction: column; gap: 14px;
}
.result-label { font-family: var(--mono); font-size: 12px; color: var(--green); letter-spacing: 0.08em; }
.result-field { display: flex; flex-direction: column; gap: 6px; }
.copy-row { display: flex; gap: 8px; align-items: center; }
.copy-row .field-input { flex: 1; font-size: 12px; }
.btn-copy {
  font-family: var(--mono); font-size: 11px; font-weight: 700;
  background: var(--bg3); border: 1px solid var(--border2);
  color: var(--green); padding: 8px 14px; border-radius: 3px; cursor: pointer;
  white-space: nowrap; transition: background .15s;
}
.btn-copy:hover { background: var(--green-glow); }

/* ─── MEDIA LIBRARY ─── */
.media-section { display: flex; flex-direction: column; gap: 16px; }

.prefix-row {
  display: flex; align-items: flex-start; gap: 12px; flex-wrap: wrap;
  padding: 12px 14px;
  background: var(--bg2); border: 1px solid var(--border2); border-radius: 4px;
}
.prefix-chips { display: flex; gap: 6px; flex-wrap: wrap; flex: 1; }
.prefix-custom-row { display: flex; gap: 6px; align-items: center; }
.prefix-input { width: 180px !important; font-size: 12px !important; padding: 6px 10px !important; }

.media-filters { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-chip {
  font-family: var(--mono); font-size: 10px; font-weight: 700;
  letter-spacing: 0.12em; text-transform: uppercase;
  padding: 5px 12px; border-radius: 3px; cursor: pointer;
  background: var(--bg2); border: 1px solid var(--border2);
  color: var(--text-muted); transition: all .15s;
}
.filter-chip:hover { border-color: var(--green-dim); color: var(--text); }
.filter-chip.active { background: var(--green-glow); border-color: var(--green); color: var(--green); }

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}

.media-card {
  background: var(--panel);
  border: 1px solid var(--border2);
  border-radius: 6px;
  overflow: hidden;
  transition: border-color .15s;
}
.media-card:hover { border-color: var(--green-dim); }

.media-thumb {
  width: 100%;
  aspect-ratio: 16/9;
  background: var(--bg3);
  overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  position: relative;
}
.media-thumb img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
}
.thumb-placeholder {
  font-size: 32px; opacity: 0.3;
}

.media-info {
  padding: 12px 14px;
  display: flex; flex-direction: column; gap: 8px;
}

.media-filename {
  font-family: var(--mono); font-size: 12px; font-weight: 600;
  color: #fff; word-break: break-all;
}

.media-meta {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
}
.media-slug {
  font-family: var(--mono); font-size: 10px; color: var(--text-muted);
  flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.media-size {
  font-family: var(--mono); font-size: 10px; color: var(--text-muted);
  flex-shrink: 0;
}

.media-row {
  display: flex; flex-direction: column; gap: 4px;
}
.media-row-label {
  font-family: var(--mono); font-size: 9px; letter-spacing: 0.18em;
  text-transform: uppercase; color: var(--text-muted);
}
.media-url-input { font-size: 11px !important; padding: 7px 10px !important; }

.load-more-row { text-align: center; padding: 8px 0; }

/* ── SEO SECTION ── */
.seo-section {
  border: 1px solid var(--border2);
  border-radius: 4px; padding: 0;
  background: rgba(77,201,255,0.04);
}
.seo-summary {
  padding: 10px 14px; cursor: pointer;
  display: flex; align-items: center; gap: 8px;
  list-style: none; user-select: none;
}
.seo-summary::-webkit-details-marker { display: none; }
.seo-fields { padding: 0 14px 14px; display: flex; flex-direction: column; gap: 14px; }

.char-count {
  float: right; font-size: 10px; font-family: var(--mono);
  color: var(--text-muted); font-weight: 400;
}
.char-count.warn { color: #ff6b6b; }

.seo-preview-title {
  margin-top: 4px; font-size: 12px;
  color: #6ab3f0; font-family: var(--mono);
  padding: 4px 8px; background: rgba(77,201,255,0.06);
  border-radius: 3px; word-break: break-all;
}

.seo-autofill-row { display: flex; gap: 8px; margin-top: 4px; }

.btn-ghost.sm { padding: 4px 10px; font-size: 11px; }

/* ── COVER IMAGE ── */
.cover-input-row { display: flex; gap: 8px; align-items: center; }
.cover-input-row .field-input { flex: 1; }

.cover-preview {
  margin-top: 8px;
  border: 1px solid var(--border2);
  border-radius: 4px; overflow: hidden;
  max-width: 320px; max-height: 180px;
}
.cover-thumb {
  width: 100%; height: 180px; object-fit: cover; display: block;
}

.btn-set-cover {
  width: 100%;
  padding: 7px 12px;
  background: rgba(45,255,114,0.08);
  border: 1px solid rgba(45,255,114,0.25);
  border-radius: 3px;
  color: var(--green);
  font-size: 12px; font-family: var(--mono);
  cursor: pointer; transition: background 0.15s;
  text-align: center;
}
.btn-set-cover:hover { background: rgba(45,255,114,0.18); }
.btn-set-cover.active {
  background: rgba(45,255,114,0.18);
  border-color: var(--green);
}

/* ── COMMENT MODERATION ── */
.comments-mod-section { display: flex; flex-direction: column; gap: 16px; }
.cmt-status-tabs { display: flex; gap: 8px; flex-wrap: wrap; }

.cmt-mod-list { display: flex; flex-direction: column; gap: 12px; }
.cmt-mod-card {
  border: 1px solid var(--border2); border-radius: 6px;
  padding: 14px; background: var(--bg2);
  display: flex; flex-direction: column; gap: 8px;
}
.cmt-mod-head {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  font-size: 12px;
}
.cmt-mod-author { font-weight: 700; color: #fff; }
.cmt-mod-slug { color: var(--blue); font-family: var(--mono); font-size: 11px; }
.cmt-mod-badge {
  padding: 1px 6px; border-radius: 3px; font-size: 10px;
  background: rgba(77,201,255,.12); color: var(--blue);
  border: 1px solid rgba(77,201,255,.25);
}
.cmt-mod-score { font-family: var(--mono); font-size: 11px; color: var(--text-dim); }
.cmt-mod-score.warn { color: var(--amber); }
.cmt-mod-date { font-family: var(--mono); font-size: 10px; color: var(--text-dim); margin-left: auto; }
.cmt-mod-content {
  font-size: 13px; color: var(--text-dim); line-height: 1.6;
  white-space: pre-wrap; word-break: break-word;
  padding: 8px 10px; background: var(--bg3); border-radius: 4px;
}
.cmt-mod-actions { display: flex; gap: 8px; }
.btn-approve {
  padding: 5px 12px; border-radius: 3px; font-size: 12px; cursor: pointer;
  background: rgba(45,255,114,.1); border: 1px solid rgba(45,255,114,.3); color: var(--green);
  transition: background .15s;
}
.btn-approve:hover { background: rgba(45,255,114,.2); }
.btn-reject {
  padding: 5px 12px; border-radius: 3px; font-size: 12px; cursor: pointer;
  background: rgba(200,64,64,.1); border: 1px solid rgba(200,64,64,.3); color: #c84040;
  transition: background .15s;
}
.btn-reject:hover { background: rgba(200,64,64,.2); }

.tab-badge {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 16px; height: 16px; padding: 0 4px;
  background: #c84040; color: #fff; border-radius: 8px;
  font-size: 10px; font-weight: 700; margin-left: 4px;
}

/* ─── RESPONSIVE ─── */
@media (max-width: 480px) {
  .two-col { grid-template-columns: 1fr; }
  .product-row { grid-template-columns: 1fr; }
  .section-head { flex-direction: column; }
  .adm-main { padding: 16px; padding-bottom: 90px; }
}
</style>
