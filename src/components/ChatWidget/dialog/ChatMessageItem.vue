<template>
  <div v-if="showDateDivider" class="date-divider-pill">
    {{ formattedDateDivider }}
  </div>

  <div v-if="msg.isSystem" class="system-event-pill">
    <span>{{ msg.text }}</span>
    <span class="system-event-time">{{ formattedTime }}</span>
  </div>

  <div
    v-else
    class="msg-bubble"
    :class="{ mine: isMine, 'reaction-open': isReactionOpen }"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @click.stop="$emit('toggle-reaction-bar', msg.id)"
    @dblclick.stop="handleDoubleClick"
  >
    <MessageReactions
      mode="picker"
      :reactions="msg.reactions"
      :current-uid="currentUid"
      :is-mine="isMine"
      :is-picker-open="isHovered || isReactionOpen"
      @toggle="onToggleReaction"
    />

    <div class="msg-top">
      <span class="msg-author">{{ msg.senderName }}</span>

      <div v-if="isMine" class="msg-controls-wrap" @click.stop @dblclick.stop>
        <Transition name="controls-slide" mode="out-in">
          <button
            v-if="!isMenuExpanded"
            key="trigger"
            type="button"
            class="del-btn trigger-btn"
            @click="openControlsMenu"
            :title="$t('chat.edit_message')"
          >
            <Pencil :size="13" />
          </button>

          <div v-else key="actions" class="msg-controls">
            <button
              v-if="msg.text"
              type="button"
              class="del-btn edit"
              @click="handleEditClick"
              :title="$t('chat.edit_message')"
            >
              <Pencil :size="13" />
            </button>
            <button
              type="button"
              class="del-btn"
              @click="handleDeleteForMeClick"
              :title="$t('chat.delete_for_me')"
            >
              <Eraser :size="13" />
            </button>
            <button
              type="button"
              class="del-btn"
              @click="handleDeleteForEveryoneClick"
              :title="$t('chat.delete_for_everyone')"
            >
              <Trash2 :size="13" />
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <div
      v-if="msg.mediaCard"
      class="media-share-card"
      @click.stop="$emit('open-media', msg.mediaCard.media_type, msg.mediaCard.id)"
      @dblclick.stop
    >
      <img
        v-if="msg.mediaCard.poster_path"
        :src="getImageUrl(msg.mediaCard.poster_path, 'poster', 'w154')"
        class="share-poster"
        alt="Poster"
      />
      <div class="share-info">
        <span class="share-tag">🎬 {{ $t('chat.recommended_badge') }}</span>
        <h4 class="share-title">{{ msg.mediaCard.title }}</h4>
        <p class="share-meta">
          {{ msg.mediaCard.release_date?.slice(0, 4) }}
          <span v-if="msg.mediaCard.vote_average"> • ⭐ {{ msg.mediaCard.vote_average }}</span>
        </p>
      </div>

      <CollectionButtons :media="toCollectionMedia(msg.mediaCard)" />
    </div>

    <div v-if="isEditing" class="inline-edit-box" @click.stop @dblclick.stop>
      <input
        v-model="editingText"
        type="text"
        class="inline-edit-input"
        @keyup.enter="saveEditing"
        @keyup.esc="cancelEditing"
      />
      <div class="inline-edit-actions">
        <button
          type="button"
          class="inline-btn save"
          :disabled="!editingText.trim()"
          @click="saveEditing"
        >
          <Check :size="13" />
        </button>
        <button type="button" class="inline-btn cancel" @click="cancelEditing">
          <X :size="13" />
        </button>
      </div>
    </div>

    <p v-else-if="msg.text" class="msg-text">{{ msg.text }}</p>

    <div class="msg-bottom">
      <MessageReactions
        mode="chips"
        :reactions="msg.reactions"
        :current-uid="currentUid"
        @toggle="onToggleReaction"
      />

      <span class="msg-time">
        <span v-if="msg.editedAt" class="edited-label">({{ $t('chat.edited_mark') }}) </span>
        {{ formattedTime }}
        <span v-if="isMine" class="read-ticks" :class="{ read: isReadByOthers }"> ✓ </span>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { getImageUrl } from '../../../utils/getImageUrl'
import type { ChatMessage, SharedMediaCard } from '../../../types/chat'
import type { FirebaseItemType } from '../../../types/media'
import CollectionButtons from '../../../components/CollectionButtons/CollectionButtons.vue'
import MessageReactions from './MessageReactions.vue'
import { Pencil, Eraser, Trash2, Check, X } from 'lucide-vue-next'

const props = defineProps<{
  msg: ChatMessage
  showDateDivider: boolean
  isMine: boolean
  isReadByOthers: boolean
  currentUid?: string
  isReactionOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'edit', messageId: string, newText: string): void
  (e: 'delete-for-me', messageId: string): void
  (e: 'delete-for-everyone', messageId: string): void
  (e: 'open-media', type: 'movie' | 'tv', id: number): void
  (e: 'toggle-reaction', messageId: string, emoji: string): void
  (e: 'toggle-reaction-bar', messageId: string): void
}>()

const { t, locale } = useI18n()

const isHovered = ref(false)
const isEditing = ref(false)
const editingText = ref('')
const isMenuExpanded = ref(false)
let hoverCloseTimer: ReturnType<typeof setTimeout> | null = null
let menuAutoCloseTimer: ReturnType<typeof setTimeout> | null = null

const myCurrentReaction = computed(() => {
  if (!props.currentUid || !props.msg.reactions) return null
  for (const [emoji, uids] of Object.entries(props.msg.reactions)) {
    if (Array.isArray(uids) && uids.includes(props.currentUid)) {
      return emoji
    }
  }
  return null
})

const clearHoverTimer = () => {
  if (hoverCloseTimer) {
    clearTimeout(hoverCloseTimer)
    hoverCloseTimer = null
  }
}

const clearMenuTimer = () => {
  if (menuAutoCloseTimer) {
    clearTimeout(menuAutoCloseTimer)
    menuAutoCloseTimer = null
  }
}

const closeControlsMenu = () => {
  clearMenuTimer()
  isMenuExpanded.value = false
}

const openControlsMenu = () => {
  clearMenuTimer()
  isMenuExpanded.value = true
  menuAutoCloseTimer = setTimeout(() => {
    isMenuExpanded.value = false
  }, 4000)
}

const handleEditClick = () => {
  closeControlsMenu()
  startEditing()
}

const handleDeleteForMeClick = () => {
  closeControlsMenu()
  emit('delete-for-me', props.msg.id)
}

const handleDeleteForEveryoneClick = () => {
  closeControlsMenu()
  emit('delete-for-everyone', props.msg.id)
}

const onMouseEnter = () => {
  clearHoverTimer()
  isHovered.value = true
}

const onMouseLeave = () => {
  clearHoverTimer()
  hoverCloseTimer = setTimeout(() => {
    isHovered.value = false
  }, 180)
}

const onToggleReaction = (emoji: string) => {
  clearHoverTimer()
  isHovered.value = false
  emit('toggle-reaction', props.msg.id, emoji)
}

const handleDoubleClick = () => {
  if (isEditing.value || !props.currentUid) return
  window.getSelection()?.removeAllRanges()
  const targetEmoji = myCurrentReaction.value || '❤️'
  onToggleReaction(targetEmoji)
}

onUnmounted(() => {
  clearHoverTimer()
  clearMenuTimer()
})

const startEditing = () => {
  isEditing.value = true
  editingText.value = props.msg.text
}

const cancelEditing = () => {
  isEditing.value = false
  editingText.value = ''
}

const saveEditing = () => {
  const trimmed = editingText.value.trim()
  if (!trimmed) return
  emit('edit', props.msg.id, trimmed)
  cancelEditing()
}

const toCollectionMedia = (card: SharedMediaCard): FirebaseItemType => ({
  id: card.id,
  media_type: card.media_type,
  title: card.media_type === 'movie' ? card.title : undefined,
  name: card.media_type === 'tv' ? card.title : undefined,
  poster_path: card.poster_path,
  release_date: card.media_type === 'movie' ? card.release_date : undefined,
  first_air_date: card.media_type === 'tv' ? card.release_date : undefined,
  vote_average: card.vote_average,
})

const formattedDateDivider = computed(() => {
  const d = new Date(props.msg.createdAt)
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime()

  if (msgDay === todayStart) return t('chat.today')
  if (msgDay === yesterdayStart) return t('chat.yesterday')

  return d.toLocaleDateString(locale.value, {
    day: 'numeric',
    month: 'long',
  })
})

const formattedTime = computed(() =>
  new Date(props.msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
)
</script>

<style scoped>
.date-divider-pill {
  align-self: center;
  padding: 3px 12px;
  margin: 2px 0;
  border-radius: 999px;
  background: rgba(18, 22, 26, 0.82);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid var(--glass-border);
  box-shadow:
    0 4px 10px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  color: var(--color-light-grey);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2px;
  user-select: none;
  flex-shrink: 0;
}
.system-event-pill {
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--glass-border);
  color: var(--color-light-grey);
  font-size: 11px;
}
.system-event-time {
  opacity: 0.7;
  font-size: 10px;
}
.msg-bubble {
  position: relative;
  min-width: 190px;
  max-width: 82%;
  height: auto;
  flex-shrink: 0;
  align-self: flex-start;
  padding: 8px 12px;
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, var(--glass-bg) 100%);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.msg-bubble:hover,
.msg-bubble.reaction-open {
  z-index: 15;
}
.msg-bubble.mine {
  align-self: flex-end;
  background: linear-gradient(180deg, rgba(175, 25, 25, 0.42) 0%, var(--glass-red-soft) 100%);
  border-color: rgba(255, 95, 70, 0.45);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
}
.msg-top {
  min-height: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.msg-author {
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  color: var(--color-light-grey);
}
.msg-controls-wrap {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 16px;
  overflow: hidden;
}
.msg-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}
.del-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--color-light-grey);
  font-size: 12px;
  cursor: pointer;
  padding: 0 2px;
  transition:
    color 0.2s ease,
    transform 0.15s ease;
}
.del-btn:hover {
  color: var(--color-hover);
}
.del-btn:active {
  transform: scale(0.9);
}
.controls-slide-enter-active,
.controls-slide-leave-active {
  transition:
    opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.controls-slide-enter-from {
  opacity: 0;
  transform: translateX(12px);
}
.controls-slide-leave-to {
  opacity: 0;
  transform: translateX(8px);
}
.inline-edit-box {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
}
.inline-edit-input {
  flex: 1;
  min-width: 140px;
  padding: 5px 8px;
  border-radius: 8px;
  border: 1px solid var(--glass-border-bright);
  background-color: rgba(0, 0, 0, 0.5);
  color: var(--color-white);
  font-size: 13px;
  outline: none;
}
.inline-edit-actions {
  display: flex;
  gap: 4px;
}
.inline-btn {
  padding: 4px 7px;
  border-radius: 6px;
  border: 1px solid var(--glass-border);
  color: var(--color-white);
  font-size: 11px;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}
.inline-btn:active:not(:disabled) {
  transform: translateY(1px) scale(0.95);
  box-shadow: none;
}
.inline-btn.save {
  background-color: var(--glass-green);
}
.inline-btn.save:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.inline-btn.cancel {
  background-color: var(--glass-red-soft);
}
.media-share-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 38px 7px 7px;
  border-radius: 10px;
  background: var(--glass-card);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  cursor: pointer;
  overflow: hidden;
  flex-shrink: 0;
  transition:
    border-color 0.25s ease,
    background-color 0.25s ease,
    transform 0.15s ease,
    box-shadow 0.15s ease;
}
.media-share-card:hover {
  border-color: var(--glass-border-bright);
  background-color: rgba(255, 255, 255, 0.08);
}
.media-share-card:active {
  transform: translateY(1px) scale(0.98);
  box-shadow: none;
}
.media-share-card :deep(.small-btn-container) {
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
  gap: 4px;
}
.media-share-card :deep(.small-btn-item svg) {
  width: 18px;
  height: 18px;
}
.share-poster {
  width: 48px;
  height: 72px;
  flex-shrink: 0;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid var(--glass-border);
}
.share-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
}
.share-tag {
  font-size: 10px;
  color: var(--color-hover);
  font-weight: 700;
}
.share-title {
  font-size: 14px;
  margin: 0;
}
.share-meta {
  font-size: 12px;
  color: var(--color-light-grey);
}
.msg-text {
  font-size: 14px;
  line-height: 1.4;
  word-break: break-word;
}
.msg-bottom {
  min-height: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  flex-shrink: 0;
}
.msg-time {
  font-size: 10px;
  line-height: 1;
  color: var(--color-light-grey);
  margin-left: auto;
  flex-shrink: 0;
}
.read-ticks {
  margin-left: 4px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.55);
}
.read-ticks.read {
  color: #60a5fa;
  text-shadow: 0 0 8px var(--color-shadow-blue);
}
.edited-label {
  opacity: 0.75;
  font-style: italic;
}
</style>
