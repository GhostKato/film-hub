<template>
  <div class="chat-header">
    <div class="chat-head-left">
      <UserBadge v-if="peerProfile" :user="peerProfile" />
      <div v-else-if="isGroup" class="group-header-info">
        <span class="group-title">👥 {{ groupTitle }}</span>
        <span class="group-members-count">
          {{ $t('chat.participants_count', { count: participantsCount }) }}
        </span>
      </div>
    </div>

    <div class="chat-head-right">
      <div class="edit-mode-group">
        <button
          v-if="!isEditMode && hasMyMessages"
          class="header-action-btn edit-toggle-btn"
          @click="$emit('toggle-edit')"
          :title="$t('chat.edit_chat_mode')"
        >
          <Pencil :size="15" />
        </button>

        <button
          v-if="hasMessages"
          class="header-action-btn danger-action"
          @click="$emit('clear-chat')"
          :title="$t('chat.clear_history')"
        >
          <Eraser :size="15" />
        </button>

        <button
          v-if="isGroup"
          class="header-action-btn danger-action leave-group-btn"
          :class="{ confirming: isConfirmingLeave }"
          @click="handleLeaveClick"
          :title="$t('chat.leave_group')"
        >
          <LogOut :size="15" />
          <span v-if="isConfirmingLeave">{{ $t('chat.leave_group_confirm') }}</span>
        </button>
      </div>

      <button
        class="header-action-btn close-chat-btn"
        :class="{ 'finish-edit-state': isEditMode }"
        @click="isEditMode ? $emit('toggle-edit') : $emit('close-chat')"
        :title="isEditMode ? $t('chat.finish_edit') : $t('chat.close_chat')"
      >
        {{ isEditMode ? $t('chat.finish_edit_short') : $t('chat.close_chat') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import type { UserProfile } from '@/types/chat'
import UserBadge from '../users/UserBadge.vue'
import { Pencil, Eraser, LogOut } from 'lucide-vue-next'

defineProps<{
  peerProfile: UserProfile | null
  isGroup: boolean
  groupTitle: string
  participantsCount: number
  isEditMode: boolean
  hasMyMessages: boolean
  hasMessages: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle-edit'): void
  (e: 'clear-chat'): void
  (e: 'leave-group'): void
  (e: 'close-chat'): void
}>()

const isConfirmingLeave = ref(false)
let leaveConfirmTimer: ReturnType<typeof setTimeout> | null = null

const clearLeaveTimer = () => {
  if (leaveConfirmTimer) {
    clearTimeout(leaveConfirmTimer)
    leaveConfirmTimer = null
  }
}

const handleLeaveClick = () => {
  if (!isConfirmingLeave.value) {
    isConfirmingLeave.value = true
    leaveConfirmTimer = setTimeout(() => {
      isConfirmingLeave.value = false
    }, 3000)
    return
  }
  clearLeaveTimer()
  isConfirmingLeave.value = false
  emit('leave-group')
}

onUnmounted(() => {
  clearLeaveTimer()
})
</script>

<style scoped>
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
.header-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 5px 8px;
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
</style>
