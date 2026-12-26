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
  white-space: nowrap;
  text-decoration: none;
  color: rgba(204, 204, 204, 0.78);
  font-size: 14px;
  padding: 6px 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.author-logo {
  width: 26px;
  height: 26px;
  object-fit: contain;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform: translateZ(0);
  transition: transform 0.2s ease;
}

.author-text strong {
  color: var(--color-white);
  font-weight: 600;
}

.author-link:hover {
  color: var(--color-white);
  border-color: rgba(220, 45, 40, 0.75);
}

.author-link:hover .author-logo {
  transform: scale(1.08);
}

.author-link:active {
  transform: scale(0.98);
}
</style>
