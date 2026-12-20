<template>
  <form class="input-bar" @submit.prevent="handleSend">
    <input
      ref="inputRef"
      v-model="draft"
      type="text"
      class="chat-input"
      :placeholder="$t('chat.message_placeholder')"
      @input="handleTyping"
    />
    <EmojiPickerPopover ref="emojiPickerRef" @select="insertEmoji" />
    <button type="submit" class="send-btn" :disabled="!draft.trim()">
      <SendHorizontal :size="16" />
    </button>
  </form>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import EmojiPickerPopover from './EmojiPickerPopover.vue'
import { SendHorizontal } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'send', text: string): void
  (e: 'typing', isTyping: boolean): void
}>()

const draft = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const emojiPickerRef = ref<InstanceType<typeof EmojiPickerPopover> | null>(null)
let typingTimer: ReturnType<typeof setTimeout> | null = null

const clearTypingTimer = () => {
  if (typingTimer) {
    clearTimeout(typingTimer)
    typingTimer = null
  }
}

const handleTyping = () => {
  emit('typing', true)
  clearTypingTimer()
  typingTimer = setTimeout(() => {
    emit('typing', false)
  }, 2000)
}

const insertEmoji = (emoji: string) => {
  draft.value += emoji
  handleTyping()
  inputRef.value?.focus()
}

const handleSend = () => {
  const text = draft.value.trim()
  if (!text) return
  draft.value = ''
  emojiPickerRef.value?.close()
  clearTypingTimer()
  emit('typing', false)
  emit('send', text)
}

onUnmounted(() => {
  clearTypingTimer()
})
</script>

<style scoped>
.input-bar {
  position: relative;
  display: flex;
  gap: 8px;
  padding: 10px;
  border-top: 1px solid var(--glass-border);
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.52) 100%);
}
.chat-input {
  flex: 1;
  min-width: 0;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background-color: var(--glass-bg);
  color: var(--color-white);
  outline: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  transition:
    border-color 0.2s ease,
    background-color 0.25s ease;
}
.chat-input::placeholder {
  color: rgba(255, 255, 255, 0.55);
}
.chat-input:hover {
  border-color: var(--color-hover);
  background-color: var(--glass-modal);
}
.chat-input:focus {
  border-color: var(--color-red);
  background-color: var(--glass-modal);
}
.send-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background-color: var(--glass-red);
  color: var(--color-white);
  cursor: pointer;
  font-size: 16px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transition:
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.2s ease;
}
.send-btn:hover:not(:disabled) {
  background-color: var(--glass-hover);
  border-color: var(--glass-border-bright);
}
.send-btn:active:not(:disabled) {
  transform: translateY(1px) scale(0.95);
  box-shadow: none;
  transition-duration: 0.08s;
}
.send-btn:disabled {
  background-color: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.35);
  box-shadow: none;
  cursor: not-allowed;
}
</style>
