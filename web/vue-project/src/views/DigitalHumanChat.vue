<template>
  <div class="chat-page">
    <div class="chat-layout">
      <!-- Left: Info -->
      <div class="chat-sidebar card p-5">
        <img :src="dh.avatar" :alt="dh.name" class="chat-avatar" />
        <h3 class="chat-name">{{ dh.name }}</h3>
        <p class="chat-meta">{{ dh.lifespan }} · {{ dh.relationship }}</p>
        <div class="divider my-4"></div>
        <p class="text-sm text-secondary mb-4">{{ dh.bio }}</p>
        <div class="memory-sources">
          <h4 class="text-xs font-semibold text-muted uppercase tracking-wide mb-2">记忆来源</h4>
          <div class="source-item" v-for="s in sources" :key="s"><span class="source-dot"></span>{{ s }}</div>
        </div>
      </div>
      <!-- Center: Chat -->
      <div class="chat-main">
        <div class="chat-messages">
          <div class="msg msg-user" v-for="(msg, i) in messages" :key="i">
            <div class="msg-bubble" :class="msg.from">{{ msg.text }}</div>
          </div>
        </div>
        <div class="chat-input-area">
          <input type="text" class="input" placeholder="和爷爷聊聊……" />
          <button class="btn btn-accent">发送</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { digitalHumans } from '@/data/digitalHumans'
const dh = digitalHumans[0]
const messages = [
  { from: 'user', text: '爷爷，你小时候住在哪里呀？' },
  { from: 'ai', text: '我小时候住在山东的一个小村子里，家里有大片稻田。春天的时候，油菜花开得到处都是，金灿灿的。' },
  { from: 'user', text: '你小时候最喜欢做什么？' },
  { from: 'ai', text: '我最喜欢帮祖父母干活，特别是收割庄稼的季节。不过说实话，我更喜欢在晚上听爷爷讲故事。' },
  { from: 'user', text: '你是怎么决定来北京的？' },
  { from: 'ai', text: '1958年，我考上了清华大学。那是我们村第一个大学生，你太奶奶高兴得逢人就说。' },
]
const sources = ['2018年爷爷采访视频', '爷爷2017年录音', '奶奶提供的家庭回忆', '家族老照片']
</script>

<style scoped>
.chat-page { height: calc(100vh - var(--header-height) - 64px); }
.chat-layout { display: flex; gap: 20px; height: 100%; }
.chat-sidebar { width: 280px; flex-shrink: 0; overflow-y: auto; }
.chat-avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; margin-bottom: 12px; }
.chat-name { font-size: 1.125rem; font-weight: 600; }
.chat-meta { font-size: 0.875rem; color: var(--color-text-muted); }
.source-item { display: flex; align-items: center; gap: 8px; font-size: 0.8125rem; color: var(--color-text-secondary); padding: 4px 0; }
.source-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-accent-light); flex-shrink: 0; }
.chat-main { flex: 1; display: flex; flex-direction: column; background: var(--color-surface); border: 1px solid var(--color-divider); border-radius: var(--radius-lg); overflow: hidden; }
.chat-messages { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 16px; }
.msg-bubble { max-width: 70%; padding: 14px 18px; border-radius: var(--radius-lg); font-size: 0.9375rem; line-height: 1.6; }
.msg-bubble.user { align-self: flex-end; background: var(--color-text); color: var(--color-text-inverse); border-bottom-right-radius: 4px; }
.msg-bubble.ai { align-self: flex-start; background: var(--color-bg); color: var(--color-text); border-bottom-left-radius: 4px; }
.chat-input-area { display: flex; gap: 12px; padding: 16px 24px; border-top: 1px solid var(--color-divider); }
.chat-input-area .input { flex: 1; }
</style>
