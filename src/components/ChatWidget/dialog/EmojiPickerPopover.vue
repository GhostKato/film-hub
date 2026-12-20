<template>
  <div ref="rootRef" class="emoji-picker-wrap">
    <Transition name="emoji-pop">
      <div v-if="isOpen" class="emoji-picker-popover">
        <div class="emoji-grid">
          <button
            v-for="emoji in CHAT_EMOJIS"
            :key="emoji"
            type="button"
            class="emoji-item-btn"
            @click="$emit('select', emoji)"
          >
            {{ emoji }}
          </button>
        </div>
      </div>
    </Transition>

    <button
      type="button"
      class="emoji-toggle-btn"
      :class="{ active: isOpen }"
      :title="$t('chat.emoji_picker')"
      @click="isOpen = !isOpen"
    >
      <Smile :size="18" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Smile } from 'lucide-vue-next'

const CHAT_EMOJIS = [
  '😀',
  '😂',
  '🤣',
  '🥰',
  '😍',
  '😎',
  '🤩',
  '🤔',
  '😮',
  '🤯',
  '😢',
  '😭',
  '😡',
  '🤬',
  '🥱',
  '😴',
  '🤮',
  '💩',
  '🤡',
  '👻',
  '👍',
  '👎',
  '👏',
  '🙌',
  '🤝',
  '🙏',
  '❤️',
  '💔',
  '🔥',
  '⭐',
  '🎬',
  '🍿',
  '🎥',
  '📺',
  '🎉',
  '💯',
]

defineEmits<{
  (e: 'select', emoji: string): void
}>()

const isOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const close = () => {
  isOpen.value = false
}

defineExpose({ close })

const handleOutsideClick = (e: MouseEvent) => {
  if (!isOpen.value) return
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleOutsideClick))
onUnmounted(() => document.removeEventListener('click', handleOutsideClick))
</script>

<style scoped>
.emoji-picker-wrap {
  display: flex;
  align-items: stretch;
}
.emoji-picker-popover {
  position: absolute;
  bottom: calc(100% + 6px);
  right: 10px;
  z-index: 25;
  width: 256px;
  max-width: calc(100% - 20px);
  padding: 8px;
  border-radius: 14px;
  background: var(--glass-modal);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid var(--glass-border-bright);
  box-shadow:
    0 16px 36px rgba(0, 0, 0, 0.85),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
}
.emoji-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
  max-height: 168px;
  overflow-y: auto;
}
.emoji-item-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    background-color 0.15s ease;
}
.emoji-item-btn:hover {
  transform: scale(1.18);
  background-color: var(--glass-bg-light);
}
.emoji-item-btn:active {
  transform: scale(0.94);
}
.emoji-toggle-btn {
  width: 38px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background-color: var(--glass-bg-light);
  color: var(--color-white);
  cursor: pointer;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  transition:
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.25s ease,
    border-color 0.25s ease;
}
.emoji-toggle-btn:hover,
.emoji-toggle-btn.active {
  background-color: var(--glass-hover);
  border-color: var(--glass-border-bright);
}
.emoji-toggle-btn:active {
  transform: translateY(1px) scale(0.95);
}
.emoji-pop-enter-active,
.emoji-pop-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.emoji-pop-enter-from,
.emoji-pop-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}
</style>
