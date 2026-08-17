<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-inner">
        <div class="footer-brand">
          <span class="footer-name">家族记忆</span>
          <span class="footer-tagline">让爱与记忆，跨越时间</span>
        </div>
        <div class="footer-copy">
          &copy; 2026 Family Memory. 保留所有权利。
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 40px 0;
  border-top: 1px solid var(--color-divider);
  background-color: var(--color-bg-warm);
}
.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.footer-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text);
}
.footer-tagline {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
.footer-copy {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
@media (max-width: 768px) {
  .footer-inner {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
}
</style>
