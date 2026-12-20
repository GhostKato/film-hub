<template>
  <transition-group name="pop" tag="div" class="noti-wrapper">
    <div
      v-for="item in notificationStore.list"
      :key="item.id"
      class="noti"
      :class="item.type"
      @click="notificationStore.removeNotification(item.id)"
    >
      <div class="icon">
        <component :is="getIconComponent(item.type)" :size="26" :stroke-width="2.5" />
      </div>
      <div class="text">{{ item.message }}</div>
    </div>
  </transition-group>
</template>

<script setup lang="ts">
import { Check, Info, Plus, Minus, X } from 'lucide-vue-next'
import { notificationStore } from '@/stores/notifications'

const getIconComponent = (type?: string) => {
  switch (type) {
    case 'success':
      return Check
    case 'added':
      return Plus
    case 'removed':
      return Minus
    case 'error':
      return X
    default:
      return Info
  }
}
</script>

<style scoped>
.noti-wrapper {
  position: fixed;
  bottom: 1.2rem;
  left: 1.2rem;
  z-index: 99999;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.noti {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 15px;
  min-width: 260px;
  max-width: 350px;
  background:
    radial-gradient(circle at 12% 0%, rgba(159, 27, 25, 0.2) 0%, transparent 55%),
    var(--glass-modal);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--glass-border-bright);
  transform-origin: left center;
  cursor: pointer;
}
.icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.9;
}
.success {
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.75),
    0 0 14px var(--color-shadow-green),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.success .icon {
  color: var(--color-green);
}
.info {
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.75),
    0 0 14px var(--color-shadow-blue),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.info .icon {
  color: var(--color-blue);
}
.added {
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.75),
    0 0 14px var(--color-shadow-green),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.added .icon {
  color: var(--color-green);
}
.removed {
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.75),
    0 0 14px var(--color-shadow-red),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.removed .icon {
  color: var(--color-red);
}
.error {
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.75),
    0 0 14px var(--color-shadow-red),
    inset 0 1px 0 rgba(255, 255, 255, 0.24);
  color: var(--color-red);
}
.error .icon {
  color: var(--color-red);
}
.pop-enter-from {
  opacity: 0;
  transform: translateX(-30%) scale(0.88);
}
.pop-enter-active {
  transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.pop-leave-active {
  transition: all 0.3s ease;
  opacity: 0;
  transform: translateX(-25%) scale(0.95);
}
</style>
