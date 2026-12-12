<template>
  <div
    v-if="mode === 'picker'"
    class="reaction-picker-bar"
    :class="{ open: isPickerOpen, mine: isMine }"
    @click.stop
    @dblclick.stop
  >
    <button
      v-for="emoji in QUICK_REACTIONS"
      :key="emoji"
      type="button"
      class="reaction-pick-btn"
      :class="{ active: hasMyReaction(emoji) }"
      @click="$emit('toggle', emoji)"
    >
      {{ emoji }}
    </button>
  </div>

  <div v-else-if="reactionChips.length" class="reactions-list" @click.stop @dblclick.stop>
    <button
      v-for="item in reactionChips"
      :key="item.emoji"
      type="button"
      class="reaction-chip"
      :class="{ mine: item.isMine }"
      @click="$emit('toggle', item.emoji)"
    >
      <span>{{ item.emoji }}</span>
      <span class="reaction-count">{{ item.count }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const QUICK_REACTIONS = ['❤️', '🔥', '😂', '👍', '🍿', '🤯', '👎', '🥱', '💩']

const props = defineProps<{
  mode: 'picker' | 'chips'
  reactions?: Record<string, string[]>
  currentUid?: string
  isMine?: boolean
  isPickerOpen?: boolean
}>()

defineEmits<{
  (e: 'toggle', emoji: string): void
}>()

const hasMyReaction = (emoji: string) => {
  if (!props.currentUid || !props.reactions?.[emoji]) return false
  return props.reactions[emoji].includes(props.currentUid)
}

const reactionChips = computed(() => {
  if (!props.reactions) return []
  return Object.entries(props.reactions)
    .filter(([, uids]) => Array.isArray(uids) && uids.length > 0)
    .sort((a, b) => {
      const idxA = QUICK_REACTIONS.indexOf(a[0])
      const idxB = QUICK_REACTIONS.indexOf(b[0])
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB)
    })
    .map(([emoji, uids]) => ({
      emoji,
      count: uids.length,
      isMine: Boolean(props.currentUid && uids.includes(props.currentUid)),
    }))
})
</script>

<style scoped>
.reaction-picker-bar {
  position: absolute;
  bottom: calc(100% + 4px);
  left: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(14, 18, 22, 0.92);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border-bright);
  box-shadow:
    0 8px 20px rgba(0, 0, 0, 0.75),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(4px) scale(0.95);
  transition:
    opacity 0.18s ease,
    transform 0.18s ease,
    visibility 0.18s ease;
  z-index: 20;
}
.reaction-picker-bar::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 8px;
}
.reaction-picker-bar.mine {
  left: auto;
  right: 0;
}
.reaction-picker-bar.open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0) scale(1);
}
.reaction-pick-btn {
  width: 25px;
  height: 25px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  font-size: 14px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    transform 0.15s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.15s ease;
}
.reaction-pick-btn:hover {
  transform: scale(1.24);
  background-color: rgba(255, 255, 255, 0.12);
}
.reaction-pick-btn.active {
  background-color: var(--glass-red);
  box-shadow: 0 0 8px rgba(255, 61, 0, 0.5);
}
.reactions-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
.reaction-chip {
  height: 18px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 6px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background-color: rgba(0, 0, 0, 0.36);
  color: var(--color-white);
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    background-color 0.2s ease,
    border-color 0.2s ease;
}
.reaction-chip:hover {
  border-color: var(--glass-border-bright);
  background-color: rgba(255, 255, 255, 0.12);
}
.reaction-chip:active {
  transform: scale(0.92);
}
.reaction-chip.mine {
  background-color: var(--glass-red);
  border-color: var(--color-hover);
  box-shadow: 0 0 8px rgba(255, 61, 0, 0.35);
}
.reaction-count {
  font-size: 10px;
  font-weight: 700;
}
</style>
