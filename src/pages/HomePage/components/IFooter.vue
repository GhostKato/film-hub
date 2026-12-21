<template>
  <footer class="footer">
    <a
      href="https://www.linkedin.com/in/maksym-osadchenko"
      target="_blank"
      rel="noopener noreferrer"
      class="author-link"
    >
      <img :src="ghostLogo" alt="GhostKato" class="author-logo" />
      <span class="author-text">
        Developed by <strong>GhostKato</strong> &copy; {{ yearLabel }}
      </span>
    </a>
  </footer>
</template>

<script setup lang="ts">
import ghostLogo from '@/assets/images/logo_dev_2d_transp_dark.png'

const START_YEAR = 2025
const currentYear = new Date().getFullYear()
const yearLabel = currentYear > START_YEAR ? `${START_YEAR}–${currentYear}` : `${START_YEAR}`
</script>

<style scoped>
.footer {
  position: relative;
  z-index: 20;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(10, 5, 5, 0.45) 0%, rgba(0, 0, 0, 0.92) 100%);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 5%;
  width: 90%;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(220, 45, 40, 0.5) 50%, transparent 100%);
  pointer-events: none;
}

.author-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--color-light-grey);
  font-size: 14px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid transparent;
  transition:
    color 0.25s ease,
    border-color 0.25s ease,
    background-color 0.25s ease,
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.author-logo {
  width: 26px;
  height: 26px;
  object-fit: contain;
  filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.45));
  transition:
    transform 0.25s ease,
    filter 0.25s ease;
}

.author-text strong {
  color: var(--color-white);
  font-weight: 700;
  letter-spacing: 0.3px;
}

.author-link:hover {
  color: var(--color-white);
  background-color: var(--glass-bg-light);
  border-color: var(--glass-border);
  transform: translateY(-1px);
}

.author-link:hover .author-logo {
  transform: scale(1.1);
  filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.85));
}

.author-link:active {
  transform: translateY(1px) scale(0.97);
}
</style>
