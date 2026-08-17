<template>
  <div class="landing">
    <!-- Navigation -->
    <nav class="landing-nav">
      <div class="container nav-inner">
        <router-link to="/" class="nav-brand">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#B79B62"/>
            <path d="M8 20V10l6-4 6 4v10l-6-3-6 3z" stroke="white" stroke-width="1.5" fill="none"/>
            <circle cx="14" cy="13" r="2" fill="white"/>
          </svg>
          <span>家族记忆</span>
        </router-link>
        <div class="nav-links">
          <router-link to="/dashboard" class="btn btn-ghost btn-sm">登录</router-link>
          <router-link to="/dashboard" class="btn btn-primary btn-sm">开始使用</router-link>
        </div>
      </div>
    </nav>

    <!-- Hero -->
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-content">
          <div class="hero-label">Family Heritage</div>
          <h1 class="hero-title">
            让爱与记忆，<br/>跨越时间。
          </h1>
          <p class="hero-desc">
            记录你所爱的人，<br/>也留下未来的自己。
          </p>
          <div class="hero-actions">
            <router-link to="/dashboard" class="btn btn-primary btn-lg">创建我的家族</router-link>
            <router-link to="/dashboard" class="btn btn-secondary btn-lg">探索家族记忆</router-link>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-photo-main">
            <img src="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=640&h=480&fit=crop" alt="家庭合影" />
          </div>
          <div class="hero-photo-accent">
            <img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=320&h=240&fit=crop" alt="家庭时光" />
          </div>
          <div class="hero-photo-small">
            <img src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=240&h=180&fit=crop" alt="家庭聚餐" />
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="features section-lg">
      <div class="container">
        <div class="section-header">
          <div class="label">Our Mission</div>
          <h2 class="section-title">一个家族，一段历史，一生的记忆。</h2>
        </div>
        <div class="features-grid">
          <div class="feature-card card card-hover">
            <div class="feature-number">01</div>
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/></svg>
            </div>
            <h3 class="feature-title">寻找过去</h3>
            <p class="feature-desc">探索家族根源，追溯世代传承的血脉与文化。家族树、家族地图、历史资料，让过去不再模糊。</p>
            <ul class="feature-list">
              <li>家族树</li>
              <li>家族地图</li>
              <li>历史时间线</li>
              <li>人物档案</li>
            </ul>
          </div>
          <div class="feature-card card card-hover">
            <div class="feature-number">02</div>
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <h3 class="feature-title">记录现在</h3>
            <p class="feature-desc">把此刻的温度保存下来——照片、视频、故事和声音，成为未来最珍贵的礼物。</p>
            <ul class="feature-list">
              <li>照片与视频</li>
              <li>家族故事</li>
              <li>语音记录</li>
              <li>人生时间线</li>
            </ul>
          </div>
          <div class="feature-card card card-hover">
            <div class="feature-number">03</div>
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
            </div>
            <h3 class="feature-title">留下未来</h3>
            <p class="feature-desc">即使离开，你的声音仍然可以留下。创建属于自己的数字人生，让未来的家人与你对话。</p>
            <ul class="feature-list">
              <li>AI 数字人</li>
              <li>数字人生</li>
              <li>人生采访</li>
              <li>数字遗产</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Family Tree Preview -->
    <section class="tree-section section-lg">
      <div class="container">
        <div class="section-header">
          <div class="label">Family Tree</div>
          <h2 class="section-title">四代传承，根深叶茂</h2>
          <p class="section-desc">可视化展示家族的每一段关系，每一个节点都是一段人生。</p>
        </div>
        <div class="tree-visual">
          <div class="tree-row tree-gen-1">
            <div class="tree-person">
              <div class="tree-avatar"><img src="https://images.unsplash.com/photo-1581579438747-104c53d7fbc4?w=120&h=120&fit=crop&crop=face" alt="张大山"/></div>
              <span class="tree-name">张大山</span>
              <span class="tree-years">1938—2019</span>
            </div>
            <div class="tree-person">
              <div class="tree-avatar"><img src="https://images.unsplash.com/photo-1559523161-0fc0d8b38a7a?w=120&h=120&fit=crop&crop=face" alt="李秀兰"/></div>
              <span class="tree-name">李秀兰</span>
              <span class="tree-years">1942—2022</span>
            </div>
          </div>
          <div class="tree-connector">
            <div class="tree-line-v"></div>
          </div>
          <div class="tree-row tree-gen-2">
            <div class="tree-person">
              <div class="tree-avatar"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=face" alt="张明"/></div>
              <span class="tree-name">张明</span>
              <span class="tree-years">1970—</span>
            </div>
            <div class="tree-person">
              <div class="tree-avatar"><img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&h=120&fit=crop&crop=face" alt="王芳"/></div>
              <span class="tree-name">王芳</span>
              <span class="tree-years">1972—</span>
            </div>
          </div>
          <div class="tree-connector">
            <div class="tree-line-v"></div>
          </div>
          <div class="tree-row tree-gen-3">
            <div class="tree-person">
              <div class="tree-avatar"><img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=face" alt="张小雨"/></div>
              <span class="tree-name">张小雨</span>
              <span class="tree-years">1995—</span>
            </div>
            <div class="tree-person">
              <div class="tree-avatar"><img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=face" alt="张小宇"/></div>
              <span class="tree-name">张小宇</span>
              <span class="tree-years">1998—</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Memories Gallery -->
    <section class="gallery-section section-lg">
      <div class="container">
        <div class="section-header">
          <div class="label">Memories</div>
          <h2 class="section-title">每一张照片，都是一段时光</h2>
        </div>
        <div class="gallery-grid">
          <div class="gallery-item gallery-large">
            <img src="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800&h=600&fit=crop" alt="全家福" />
            <div class="gallery-overlay">
              <span class="gallery-date">1988 · 北戴河</span>
              <span class="gallery-caption">第一次全家旅行</span>
            </div>
          </div>
          <div class="gallery-item">
            <img src="https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=400&fit=crop" alt="婚礼" />
            <div class="gallery-overlay">
              <span class="gallery-date">1976 · 济南</span>
              <span class="gallery-caption">爷爷奶奶的婚礼</span>
            </div>
          </div>
          <div class="gallery-item">
            <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=400&fit=crop" alt="书法" />
            <div class="gallery-overlay">
              <span class="gallery-date">2015 · 北京</span>
              <span class="gallery-caption">爷爷的书法</span>
            </div>
          </div>
          <div class="gallery-item">
            <img src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=300&fit=crop" alt="聚餐" />
            <div class="gallery-overlay">
              <span class="gallery-date">2008 · 北京</span>
              <span class="gallery-caption">春节团圆</span>
            </div>
          </div>
          <div class="gallery-item gallery-tall">
            <img src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=600&fit=crop" alt="孩子" />
            <div class="gallery-overlay">
              <span class="gallery-date">2022 · 上海</span>
              <span class="gallery-caption">小雨获奖</span>
            </div>
          </div>
          <div class="gallery-item">
            <img src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=300&fit=crop" alt="旅行" />
            <div class="gallery-overlay">
              <span class="gallery-date">2019 · 云南</span>
              <span class="gallery-caption">家族旅行</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Digital Human -->
    <section class="digital-section section-lg">
      <div class="container">
        <div class="digital-inner">
          <div class="digital-content">
            <div class="label">Digital Human</div>
            <h2 class="digital-title">即使离开，<br/>你的声音仍然可以留下。</h2>
            <p class="digital-desc">通过照片、声音、故事和人生经历，<br/>创建属于自己的数字人生。<br/>未来的家人，可以与你对话。</p>
            <router-link to="/dashboard" class="btn btn-primary btn-lg">了解更多</router-link>
          </div>
          <div class="digital-visual">
            <div class="digital-card">
              <img class="digital-avatar" src="https://images.unsplash.com/photo-1581579438747-104c53d7fbc4?w=300&h=300&fit=crop&crop=face" alt="张大山" />
              <div class="digital-info">
                <h3>张大山</h3>
                <p>1938—2019 · 爷爷</p>
                <div class="digital-stats">
                  <span>86 张照片</span>
                  <span>8 个故事</span>
                  <span>234 次对话</span>
                </div>
                <div class="digital-status">
                  <span class="status-dot"></span>
                  数字人已激活
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Timeline Preview -->
    <section class="timeline-section section-lg">
      <div class="container">
        <div class="section-header">
          <div class="label">Timeline</div>
          <h2 class="section-title">跨越近百年的家族长河</h2>
        </div>
        <div class="timeline-bar">
          <div class="timeline-track"></div>
          <div class="timeline-events">
            <div class="timeline-dot-item" v-for="event in timelinePreview" :key="event.year">
              <div class="dot-marker"></div>
              <div class="dot-year">{{ event.year }}</div>
              <div class="dot-label">{{ event.label }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta-section section-lg">
      <div class="container">
        <div class="cta-inner">
          <h2 class="cta-title">把一个家庭的故事，<br/>留给下一代。</h2>
          <p class="cta-desc">每一个家族都值得被记住。每一段故事都应该被传承。</p>
          <router-link to="/dashboard" class="btn btn-primary btn-lg">创建我的家族</router-link>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import Footer from '@/components/Footer.vue'

const timelinePreview = [
  { year: 1938, label: '爷爷出生' },
  { year: 1965, label: '结婚' },
  { year: 1970, label: '父亲出生' },
  { year: 1995, label: '小雨出生' },
  { year: 2008, label: '奥运全家' },
  { year: 2024, label: '家族记忆启动' },
]
</script>

<style scoped>
.landing {
  background-color: var(--color-bg);
  min-height: 100vh;
}

/* Nav */
.landing-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: rgba(247, 244, 238, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-divider);
}
.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}
.nav-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-text);
  text-decoration: none;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Hero */
.hero {
  padding-top: 140px;
  padding-bottom: 80px;
}
.hero-inner {
  display: flex;
  align-items: center;
  gap: 60px;
}
.hero-content {
  flex: 1;
  min-width: 0;
}
.hero-label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-accent-dark);
  margin-bottom: 20px;
}
.hero-title {
  font-family: var(--font-display);
  font-size: 3.5rem;
  line-height: 1.15;
  font-weight: 700;
  color: var(--color-text);
  margin-bottom: 20px;
  letter-spacing: -0.02em;
}
.hero-desc {
  font-size: 1.25rem;
  color: var(--color-text-secondary);
  line-height: 1.7;
  margin-bottom: 36px;
}
.hero-actions {
  display: flex;
  gap: 12px;
}
.hero-visual {
  flex: 1;
  min-width: 0;
  position: relative;
  height: 480px;
}
.hero-photo-main {
  position: absolute;
  top: 0;
  right: 0;
  width: 400px;
  height: 320px;
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}
.hero-photo-main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-photo-accent {
  position: absolute;
  bottom: 40px;
  left: 0;
  width: 240px;
  height: 180px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 3px solid var(--color-surface);
}
.hero-photo-accent img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-photo-small {
  position: absolute;
  top: 60px;
  right: 20px;
  width: 160px;
  height: 120px;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  border: 2px solid var(--color-surface);
  z-index: 1;
}
.hero-photo-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Section Headers */
.section-header {
  text-align: center;
  margin-bottom: 56px;
}
.section-title {
  font-family: var(--font-display);
  font-size: 2.25rem;
  font-weight: 700;
  color: var(--color-text);
  margin-top: 12px;
  margin-bottom: 12px;
}
.section-desc {
  font-size: 1.125rem;
  color: var(--color-text-secondary);
  max-width: 520px;
  margin: 0 auto;
}

/* Features */
.features {
  background-color: var(--color-bg);
}
.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.feature-card {
  padding: 36px 32px;
}
.feature-number {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-accent-light);
  margin-bottom: 16px;
  line-height: 1;
}
.feature-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  background-color: var(--color-accent-bg);
  color: var(--color-accent-dark);
  margin-bottom: 20px;
}
.feature-icon svg {
  width: 24px;
  height: 24px;
}
.feature-title {
  font-size: 1.375rem;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--color-text);
}
.feature-desc {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
  line-height: 1.7;
  margin-bottom: 20px;
}
.feature-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.feature-list li {
  font-size: 0.875rem;
  color: var(--color-text-muted);
  padding-left: 16px;
  position: relative;
}
.feature-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--color-accent-light);
}

/* Tree */
.tree-section {
  background-color: var(--color-bg-warm);
}
.tree-visual {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
}
.tree-row {
  display: flex;
  gap: 48px;
}
.tree-person {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.tree-avatar {
  width: 88px;
  height: 88px;
  border-radius: var(--radius-full);
  overflow: hidden;
  border: 3px solid var(--color-surface);
  box-shadow: var(--shadow-sm);
}
.tree-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.tree-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text);
}
.tree-years {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
.tree-connector {
  display: flex;
  justify-content: center;
  height: 36px;
}
.tree-line-v {
  width: 1px;
  height: 100%;
  background-color: var(--color-accent-light);
}

/* Gallery */
.gallery-section {
  background-color: var(--color-bg);
}
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 200px;
  gap: 16px;
}
.gallery-item {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
}
.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}
.gallery-item:hover img {
  transform: scale(1.06);
}
.gallery-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px 16px 16px;
  background: linear-gradient(to top, rgba(0,0,0,0.65), transparent);
  display: flex;
  flex-direction: column;
  gap: 4px;
  opacity: 0;
  transition: opacity var(--transition-base);
}
.gallery-item:hover .gallery-overlay {
  opacity: 1;
}
.gallery-date {
  font-size: 0.75rem;
  color: rgba(255,255,255,0.7);
  letter-spacing: 0.05em;
}
.gallery-caption {
  font-size: 0.9375rem;
  color: white;
  font-weight: 500;
}
.gallery-large {
  grid-column: span 2;
  grid-row: span 2;
}
.gallery-tall {
  grid-row: span 2;
}

/* Digital Human */
.digital-section {
  background-color: var(--color-bg-warm);
}
.digital-inner {
  display: flex;
  align-items: center;
  gap: 80px;
}
.digital-content {
  flex: 1;
}
.digital-title {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-top: 12px;
  margin-bottom: 20px;
}
.digital-desc {
  font-size: 1.0625rem;
  color: var(--color-text-secondary);
  line-height: 1.8;
  margin-bottom: 32px;
}
.digital-visual {
  flex: 0 0 420px;
}
.digital-card {
  background: var(--color-surface);
  border: 1px solid var(--color-divider);
  border-radius: var(--radius-xl);
  padding: 32px;
  box-shadow: var(--shadow-md);
}
.digital-avatar {
  width: 128px;
  height: 128px;
  border-radius: var(--radius-full);
  object-fit: cover;
  border: 3px solid var(--color-surface);
  box-shadow: var(--shadow-sm);
  margin-bottom: 20px;
}
.digital-info h3 {
  font-size: 1.5rem;
  margin-bottom: 4px;
}
.digital-info p {
  font-size: 0.9375rem;
  color: var(--color-text-muted);
  margin-bottom: 16px;
}
.digital-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}
.digital-stats span {
  font-size: 0.8125rem;
  color: var(--color-text-secondary);
  padding: 4px 12px;
  background: var(--color-bg);
  border-radius: var(--radius-full);
}
.digital-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: var(--color-accent-dark);
  font-weight: 500;
}
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #4ade80;
}

/* Timeline */
.timeline-section {
  background-color: var(--color-bg);
}
.timeline-bar {
  position: relative;
  padding: 0 20px;
}
.timeline-track {
  height: 2px;
  background: linear-gradient(to right, var(--color-accent-light), var(--color-accent), var(--color-accent-light));
  border-radius: 1px;
  margin-bottom: 24px;
}
.timeline-events {
  display: flex;
  justify-content: space-between;
}
.timeline-dot-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.dot-marker {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: var(--color-accent);
  border: 2px solid var(--color-surface);
  box-shadow: var(--shadow-sm);
}
.dot-year {
  font-family: var(--font-display);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-text);
}
.dot-label {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

/* CTA */
.cta-section {
  background-color: var(--color-text);
}
.cta-inner {
  text-align: center;
}
.cta-title {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-text-inverse);
  line-height: 1.2;
  margin-bottom: 16px;
}
.cta-desc {
  font-size: 1.125rem;
  color: rgba(255,255,255,0.6);
  margin-bottom: 36px;
}
.cta-section .btn-primary {
  background-color: var(--color-accent);
  color: white;
}
.cta-section .btn-primary:hover {
  background-color: var(--color-accent-dark);
}

/* Responsive */
@media (max-width: 1024px) {
  .hero-inner {
    flex-direction: column;
    gap: 40px;
  }
  .hero-visual {
    width: 100%;
    height: 360px;
  }
  .hero-photo-main { width: 320px; height: 260px; }
  .hero-photo-accent { width: 200px; height: 150px; }
  .features-grid { grid-template-columns: 1fr; }
  .digital-inner { flex-direction: column; gap: 40px; }
  .digital-visual { flex: none; width: 100%; max-width: 420px; }
}
@media (max-width: 768px) {
  .hero { padding-top: 110px; }
  .hero-title { font-size: 2.5rem; }
  .hero-actions { flex-direction: column; }
  .gallery-grid { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 160px; }
  .gallery-large { grid-column: span 2; }
  .timeline-events { overflow-x: auto; gap: 32px; }
  .section-title { font-size: 1.75rem; }
}
</style>
