<template>
  <IButton @click="toggleMenu" variant="menu-btn">
    <Menu :size="28" />
  </IButton>
</template>

<script setup lang="ts">
import { useModalStore } from '@/stores/modal'
import { Menu } from 'lucide-vue-next'
import IButton from '@/components/IButton/IButton.vue'

const modalStore = useModalStore()

function toggleMenu() {
  modalStore.toggle('menu')
}
</script>

<style scoped>
.menu-btn:hover svg {
  transform: scale(1.1);
}

.close-icon {
  font-size: 28px;
  line-height: 1;
  color: var(--color-white);
}
</style>
