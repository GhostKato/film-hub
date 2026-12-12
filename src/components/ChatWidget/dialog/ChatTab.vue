<template>
  <div class="chat-tab" @click="activeReactionMsgId = null">
    <ChatTabHeader
      v-if="chatStore.activeChatId"
      :key="chatStore.activeChatId"
      :peer-profile="peerProfile"
      :is-group="Boolean(chatStore.activeRoom?.isGroup)"
      :group-title="groupTitleText"
      :participants-count="groupMembersList.length"
      :is-edit-mode="isEditMode"
      :has-my-messages="hasMyMessages"
      :has-messages="chatStore.activeMessages.length > 0"
      @toggle-edit="isEditMode = !isEditMode"
      @clear-chat="handleClearChat"
      @leave-group="handleLeaveGroup"
      @close-chat="handleCloseChat"
    />

    <div class="messages-wrapper">
      <Transition name="typing-fade">
        <div v-if="typingText" class="typing-floating-pill">
          {{ typingText }}
        </div>
      </Transition>

      <div ref="messagesBox" class="messages-area">
        <ChatMessageItem
          v-for="(msg, index) in chatStore.activeMessages"
          :key="msg.id"
          :msg="msg"
          :show-date-divider="shouldShowDateDivider(index)"
          :is-mine="isMyMessage(msg)"
          :is-edit-mode="isEditMode"
          :is-read-by-others="isMessageReadByOthers(msg)"
          :current-uid="authStore.user?.uid"
          :is-reaction-open="activeReactionMsgId === msg.id"
          @edit="chatStore.editMessage"
          @delete-for-me="chatStore.removeMessage"
          @delete-for-everyone="chatStore.removeMessageForEveryone"
          @open-media="openMedia"
          @toggle-reaction="handleToggleReaction"
          @toggle-reaction-bar="toggleReactionBar"
        />
      </div>
    </div>

    <ChatInputBar
      :key="chatStore.activeChatId || 'empty'"
      @send="chatStore.sendMessage"
      @typing="chatStore.setTyping"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useChatStore } from '../../../stores/chat'
import { useAuthStore } from '../../../stores/auth'
import { useFriendsStore } from '@/stores/friends'
import type { ChatMessage } from '@/types/chat'
import ChatTabHeader from './ChatTabHeader.vue'
import ChatMessageItem from './ChatMessageItem.vue'
import ChatInputBar from './ChatInputBar.vue'

const chatStore = useChatStore()
const authStore = useAuthStore()
const friendsStore = useFriendsStore()
const router = useRouter()
const { t } = useI18n()

const messagesBox = ref<HTMLElement | null>(null)
const isEditMode = ref(false)
const activeReactionMsgId = ref<string | null>(null)

const isMyMessage = (msg: ChatMessage) => msg.senderId === authStore.user?.uid

const hasMyMessages = computed(() =>
  chatStore.activeMessages.some((msg) => !msg.isSystem && msg.senderId === authStore.user?.uid),
)

const isMessageReadByOthers = (msg: ChatMessage) => {
  const myUid = authStore.user?.uid
  if (!myUid || !msg.readBy) return false
  return msg.readBy.some((uid) => uid !== myUid)
}

const toggleReactionBar = (messageId: string) => {
  activeReactionMsgId.value = activeReactionMsgId.value === messageId ? null : messageId
}

const handleToggleReaction = async (messageId: string, emoji: string) => {
  activeReactionMsgId.value = null
  await chatStore.toggleReaction(messageId, emoji)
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

const handleLeaveGroup = async () => {
  isEditMode.value = false
  await chatStore.leaveCurrentGroupChat()
}

const handleClearChat = async () => {
  isEditMode.value = false
  await chatStore.clearCurrentChat()
}

const handleCloseChat = () => {
  isEditMode.value = false
  chatStore.closeChat()
}

const openMedia = (type: 'movie' | 'tv', id: number) => {
  chatStore.isOpen = false
  router.push({ name: 'media', params: { type, id } })
}

watch(
  () => chatStore.activeChatId,
  () => {
    isEditMode.value = false
    activeReactionMsgId.value = null
  },
)

watch(hasMyMessages, (has) => {
  if (!has && isEditMode.value) {
    isEditMode.value = false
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
</script>

<style scoped>
.chat-tab {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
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
.messages-area {
  flex: 1;
  height: 100%;
  overflow-y: auto;
  padding: 28px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background:
    linear-gradient(180deg, rgba(8, 4, 4, 0.82) 0%, rgba(8, 4, 4, 0.88) 100%),
    url('/chat-bg.jpg') center / cover no-repeat;
}
</style>
