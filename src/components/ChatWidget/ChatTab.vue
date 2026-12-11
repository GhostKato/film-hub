<template>
  <div class="chat-tab">
    <div v-if="chatStore.activeChatId" class="chat-header">
      <div class="chat-head-left">
        <UserBadge v-if="peerProfile" :user="peerProfile" />
        <div v-else-if="chatStore.activeRoom?.isGroup" class="group-header-info">
          <span class="group-title">👥 {{ groupTitleText }}</span>
          <span class="group-members-count">
            {{ $t('chat.participants_count', { count: groupMembersList.length }) }}
          </span>
        </div>
      </div>

      <div class="chat-head-right">
        <div class="edit-mode-group">
          <button
            v-if="!isEditMode && hasMyMessages"
            class="header-action-btn edit-toggle-btn"
            @click="toggleEditMode"
            :title="$t('chat.edit_chat_mode')"
          >
            ✏️
          </button>

          <button
            v-if="chatStore.activeMessages.length"
            class="header-action-btn danger-action"
            @click="handleClearChat"
            :title="$t('chat.clear_history')"
          >
            🧹
          </button>

          <button
            v-if="chatStore.activeRoom?.isGroup"
            class="header-action-btn danger-action leave-group-btn"
            :class="{ confirming: isConfirmingLeave }"
            @click="handleLeaveGroup"
            :title="$t('chat.leave_group')"
          >
            {{ isConfirmingLeave ? `🚪 ${$t('chat.leave_group_confirm')}` : '🚪' }}
          </button>
        </div>

        <button
          class="header-action-btn close-chat-btn"
          :class="{ 'finish-edit-state': isEditMode }"
          @click="isEditMode ? toggleEditMode() : handleCloseChat()"
          :title="isEditMode ? $t('chat.finish_edit') : $t('chat.close_chat')"
        >
          {{ isEditMode ? $t('chat.finish_edit_short') : $t('chat.close_chat') }}
        </button>
      </div>
    </div>

    <div class="messages-wrapper">
      <Transition name="typing-fade">
        <div v-if="typingText" class="typing-floating-pill">
          {{ typingText }}
        </div>
      </Transition>

      <div ref="messagesBox" class="messages-area">
        <template v-for="(msg, index) in chatStore.activeMessages" :key="msg.id">
          <div v-if="shouldShowDateDivider(index)" class="date-divider-pill">
            {{ formatDateDivider(msg.createdAt) }}
          </div>

          <div v-if="msg.isSystem" class="system-event-pill">
            <span>{{ msg.text }}</span>
            <span class="system-event-time">{{ formatTime(msg.createdAt) }}</span>
          </div>

          <div v-else class="msg-bubble" :class="{ mine: isMyMessage(msg) }">
            <div class="msg-top">
              <span class="msg-author">{{ msg.senderName }}</span>

              <div v-if="isEditMode && isMyMessage(msg)" class="msg-controls">
                <button
                  v-if="msg.text"
                  class="del-btn edit"
                  @click="startEditingMsg(msg)"
                  :title="$t('chat.edit_message')"
                >
                  ✏️
                </button>
                <button
                  class="del-btn"
                  @click="chatStore.removeMessage(msg.id)"
                  :title="$t('chat.delete_for_me')"
                >
                  🧹
                </button>
                <button
                  class="del-btn"
                  @click="chatStore.removeMessageForEveryone(msg.id)"
                  :title="$t('chat.delete_for_everyone')"
                >
                  🗑️
                </button>
              </div>
            </div>

            <div
              v-if="msg.mediaCard"
              class="media-share-card"
              @click="openMedia(msg.mediaCard.media_type, msg.mediaCard.id)"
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
                  <span v-if="msg.mediaCard.vote_average">
                    • ⭐ {{ msg.mediaCard.vote_average }}</span
                  >
                </p>
              </div>

              <CollectionButtons :media="toCollectionMedia(msg.mediaCard)" />
            </div>

            <div v-if="editingMessageId === msg.id" class="inline-edit-box">
              <input
                v-model="editingText"
                type="text"
                class="inline-edit-input"
                @keyup.enter="saveEditedMsg(msg.id)"
                @keyup.esc="cancelEditingMsg"
              />
              <div class="inline-edit-actions">
                <button
                  type="button"
                  class="inline-btn save"
                  :disabled="!editingText.trim()"
                  @click="saveEditedMsg(msg.id)"
                >
                  ✔
                </button>
                <button type="button" class="inline-btn cancel" @click="cancelEditingMsg">✕</button>
              </div>
            </div>

            <p v-else-if="msg.text" class="msg-text">{{ msg.text }}</p>

            <span class="msg-time">
              <span v-if="msg.editedAt" class="edited-label">({{ $t('chat.edited_mark') }}) </span>
              {{ formatTime(msg.createdAt) }}
              <span
                v-if="isMyMessage(msg)"
                class="read-ticks"
                :class="{ read: isMessageReadByOthers(msg) }"
              >
                ✓
              </span>
            </span>
          </div>
        </template>
      </div>
    </div>

    <form class="input-bar" @submit.prevent="handleSend">
      <input
        v-model="draft"
        type="text"
        class="chat-input"
        :placeholder="$t('chat.message_placeholder')"
        @input="handleTyping"
      />
      <button type="submit" class="send-btn" :disabled="!draft.trim()">➤</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import { useFriendsStore } from '@/stores/friends'
import { getImageUrl } from '@/utils/getImageUrl'
import type { ChatMessage, SharedMediaCard } from '@/types/chat'
import type { FirebaseItemType } from '@/types/media'
import UserBadge from './UserBadge.vue'
import CollectionButtons from '@/components/CollectionButtons/CollectionButtons.vue'

const chatStore = useChatStore()
const authStore = useAuthStore()
const friendsStore = useFriendsStore()
const router = useRouter()
const { t, locale } = useI18n()

const draft = ref('')
const messagesBox = ref<HTMLElement | null>(null)
const isEditMode = ref(false)
const editingMessageId = ref<string | null>(null)
const editingText = ref('')
const isConfirmingLeave = ref(false)

let typingTimer: ReturnType<typeof setTimeout> | null = null
let leaveConfirmTimer: ReturnType<typeof setTimeout> | null = null

const isMyMessage = (msg: ChatMessage) => msg.senderId === authStore.user?.uid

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

const hasMyMessages = computed(() =>
  chatStore.activeMessages.some((msg) => !msg.isSystem && msg.senderId === authStore.user?.uid),
)

const isMessageReadByOthers = (msg: ChatMessage) => {
  const myUid = authStore.user?.uid
  if (!myUid || !msg.readBy) return false
  return msg.readBy.some((uid) => uid !== myUid)
}

const getDayStart = (ts: number) => {
  const d = new Date(ts)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

const shouldShowDateDivider = (index: number) => {
  const current = chatStore.activeMessages[index]
  if (!current) return false
  if (index === 0) return true
  const prev = chatStore.activeMessages[index - 1]
  if (!prev) return true
  return getDayStart(current.createdAt) !== getDayStart(prev.createdAt)
}

const formatDateDivider = (ts: number) => {
  const msgDay = getDayStart(ts)
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime()

  if (msgDay === todayStart) return t('chat.today')
  if (msgDay === yesterdayStart) return t('chat.yesterday')

  return new Date(ts).toLocaleDateString(locale.value, {
    day: 'numeric',
    month: 'long',
  })
}

const resetLeaveConfirm = () => {
  isConfirmingLeave.value = false
  if (leaveConfirmTimer) {
    clearTimeout(leaveConfirmTimer)
    leaveConfirmTimer = null
  }
}

const handleLeaveGroup = async () => {
  if (!isConfirmingLeave.value) {
    isConfirmingLeave.value = true
    leaveConfirmTimer = setTimeout(() => {
      isConfirmingLeave.value = false
    }, 3000)
    return
  }
  resetLeaveConfirm()
  isEditMode.value = false
  cancelEditingMsg()
  await chatStore.leaveCurrentGroupChat()
}

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
  if (!isEditMode.value) {
    cancelEditingMsg()
  }
}

const startEditingMsg = (msg: ChatMessage) => {
  editingMessageId.value = msg.id
  editingText.value = msg.text
}

const cancelEditingMsg = () => {
  editingMessageId.value = null
  editingText.value = ''
}

const saveEditedMsg = async (messageId: string) => {
  const trimmed = editingText.value.trim()
  if (!trimmed) return
  await chatStore.editMessage(messageId, trimmed)
  cancelEditingMsg()
}

const handleClearChat = async () => {
  isEditMode.value = false
  cancelEditingMsg()
  await chatStore.clearCurrentChat()
}

const handleCloseChat = () => {
  isEditMode.value = false
  resetLeaveConfirm()
  cancelEditingMsg()
  chatStore.closeChat()
}

const peerProfile = computed(() => {
  if (!chatStore.activePeerUid) return null
  return (
    friendsStore.profilesMap[chatStore.activePeerUid] ||
    chatStore.allUsers.find((u) => u.uid === chatStore.activePeerUid) ||
    null
  )
})

const groupMembersList = computed(() => {
  const room = chatStore.activeRoom
  if (!room?.isGroup) return []
  return room.participants
    .filter((uid) => uid !== authStore.user?.uid)
    .map(
      (uid) =>
        friendsStore.profilesMap[uid]?.displayName ||
        chatStore.allUsers.find((u) => u.uid === uid)?.displayName ||
        '...',
    )
})

const groupTitleText = computed(() => {
  const room = chatStore.activeRoom
  if (room?.groupTitle) return room.groupTitle
  return groupMembersList.value.join(', ') || t('chat.group_chat_default')
})

const typingText = computed(() => {
  const room = chatStore.activeRoom
  const myUid = authStore.user?.uid
  if (!room?.typing || !myUid) return ''
  const typingUids = Object.entries(room.typing)
    .filter(([uid, val]) => uid !== myUid && val)
    .map(
      ([uid]) =>
        friendsStore.profilesMap[uid]?.displayName ||
        chatStore.allUsers.find((u) => u.uid === uid)?.displayName ||
        '',
    )
    .filter(Boolean)
  if (!typingUids.length) return ''
  if (!room.isGroup) return `${t('chat.typing')}...`
  return `${typingUids.join(', ')} ${t('chat.typing')}...`
})

const handleTyping = () => {
  chatStore.setTyping(true)
  if (typingTimer) clearTimeout(typingTimer)
  typingTimer = setTimeout(() => {
    chatStore.setTyping(false)
  }, 2000)
}

const handleSend = async () => {
  const text = draft.value.trim()
  if (!text) return
  draft.value = ''
  chatStore.setTyping(false)
  await chatStore.sendMessage(text)
}

const openMedia = (type: 'movie' | 'tv', id: number) => {
  chatStore.isOpen = false
  router.push({ name: 'media', params: { type, id } })
}

watch(
  () => chatStore.activeChatId,
  () => {
    isEditMode.value = false
    resetLeaveConfirm()
    cancelEditingMsg()
  },
)

watch(hasMyMessages, (has) => {
  if (!has && isEditMode.value) {
    isEditMode.value = false
    cancelEditingMsg()
  }
})

watch(
  () => chatStore.activeMessages.length,
  async () => {
    await nextTick()
    if (messagesBox.value) {
      messagesBox.value.scrollTop = messagesBox.value.scrollHeight
    }
  },
  { immediate: true },
)

const formatTime = (ts: number) =>
  new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
</script>

<style scoped>
.chat-tab {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.chat-header {
  position: relative;
  padding: 9px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.42) 0%, rgba(0, 0, 0, 0.16) 100%);
}
.chat-header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 3%;
  width: 94%;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--glass-border-bright) 50%,
    transparent 100%
  );
}
.chat-head-left {
  min-width: 0;
  flex: 1;
}
.group-header-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.group-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-white);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.group-members-count {
  font-size: 11px;
  color: var(--color-light-grey);
}
.chat-head-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.edit-mode-group {
  display: flex;
  align-items: center;
  gap: 5px;
  padding-right: 8px;
  border-right: 1px solid var(--glass-border);
}
.messages-wrapper {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.typing-floating-pill {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  pointer-events: none;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  font-style: italic;
  color: #34d399;
  background: rgba(12, 16, 20, 0.82);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(52, 211, 153, 0.4);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65);
  white-space: nowrap;
  max-width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
}
.typing-fade-enter-active,
.typing-fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.typing-fade-enter-from,
.typing-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -6px);
}
.header-action-btn {
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background-color: var(--glass-bg-light);
  color: var(--color-white);
  cursor: pointer;
  font-size: 12px;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  transition:
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.2s ease;
}
.header-action-btn:hover {
  background-color: var(--glass-hover);
  border-color: var(--glass-border-bright);
}
.header-action-btn:active {
  transform: translateY(1px) scale(0.95);
  box-shadow: none;
  transition-duration: 0.08s;
}
.edit-toggle-btn.active {
  background-color: var(--glass-green);
  border-color: var(--glass-border-bright);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.danger-action {
  background-color: var(--glass-red-soft);
}
.danger-action:hover,
.leave-group-btn.confirming {
  background-color: var(--glass-red);
  border-color: var(--color-hover);
}
.leave-group-btn.confirming {
  font-weight: 700;
}
.close-chat-btn {
  width: 108px;
  text-align: center;
  font-weight: 700;
  margin-left: 2px;
}
.close-chat-btn.finish-edit-state {
  background-color: var(--glass-green);
  border-color: var(--glass-border-bright);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
}
.messages-area {
  flex: 1;
  height: 100%;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background:
    linear-gradient(180deg, rgba(8, 4, 4, 0.82) 0%, rgba(8, 4, 4, 0.88) 100%),
    url('/chat-bg.jpg') center / cover no-repeat;
}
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
.msg-controls {
  display: flex;
  gap: 6px;
}
.del-btn {
  background: transparent;
  border: none;
  color: var(--color-light-grey);
  font-size: 12px;
  cursor: pointer;
  padding: 0 2px;
  transition: color 0.2s ease;
}
.del-btn:hover {
  color: var(--color-hover);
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
.msg-time {
  font-size: 10px;
  color: var(--color-light-grey);
  align-self: flex-end;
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
.input-bar {
  display: flex;
  gap: 8px;
  padding: 10px;
  border-top: 1px solid var(--glass-border);
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.52) 100%);
}
.chat-input {
  flex: 1;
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
  width: 40px;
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
