import { db } from '@/firebase'
import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  deleteField,
  query,
  where,
  orderBy,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  increment,
  writeBatch,
} from 'firebase/firestore'
import type {
  ChatMessage,
  ChatRoom,
  SharedMediaCard,
  SystemNotificationItem,
  UserProfile,
} from '@/types/chat'
import { getChatId } from '@/utils/userHelpers'

export const sendDirectMessage = async (params: {
  sender: UserProfile
  recipientUid: string
  text: string
  mediaCard?: SharedMediaCard
}) => {
  const { sender, recipientUid, text, mediaCard } = params
  const chatId = getChatId(sender.uid, recipientUid)
  const chatRef = doc(db, 'chats', chatId)
  const chatSnap = await getDoc(chatRef)

  const previewText = text.trim() || (mediaCard ? `🎬 ${mediaCard.title}` : '')

  if (!chatSnap.exists()) {
    const newRoom: ChatRoom = {
      id: chatId,
      participants: [sender.uid, recipientUid].sort(),
      isGroup: false,
      lastMessage: previewText,
      lastSenderId: sender.uid,
      updatedAt: Date.now(),
      unreadCount: {
        [sender.uid]: 0,
        [recipientUid]: 1,
      },
      typing: {},
      clearedAt: {},
    }
    await setDoc(chatRef, newRoom)
  } else {
    await updateDoc(chatRef, {
      lastMessage: previewText,
      lastSenderId: sender.uid,
      updatedAt: Date.now(),
      [`unreadCount.${recipientUid}`]: increment(1),
    })
  }

  const msgData: Omit<ChatMessage, 'id'> = {
    senderId: sender.uid,
    senderName: sender.displayName,
    senderRole: sender.role,
    text: text.trim(),
    ...(mediaCard ? { mediaCard } : {}),
    deletedFor: [],
    readBy: [sender.uid],
    createdAt: Date.now(),
  }

  await addDoc(collection(db, 'chats', chatId, 'messages'), msgData)
}

export const sendDirectMessageBulk = async (params: {
  sender: UserProfile
  recipientUids: string[]
  text: string
}) => {
  const { sender, recipientUids, text } = params
  const clean = text.trim()
  if (!clean) return
  for (const uid of recipientUids) {
    await sendDirectMessage({
      sender,
      recipientUid: uid,
      text: clean,
    })
  }
}

export const createOrOpenGroupChat = async (params: {
  creator: UserProfile
  participantUids: string[]
  groupTitle?: string
}): Promise<string> => {
  const uniqueParticipants = Array.from(
    new Set([params.creator.uid, ...params.participantUids]),
  ).sort()
  const chatId = `group_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  const chatRef = doc(db, 'chats', chatId)

  const unreadCount: Record<string, number> = {}
  uniqueParticipants.forEach((uid) => {
    unreadCount[uid] = 0
  })

  const newRoom: ChatRoom = {
    id: chatId,
    participants: uniqueParticipants,
    isGroup: true,
    ...(params.groupTitle?.trim() ? { groupTitle: params.groupTitle.trim() } : {}),
    lastMessage: '',
    lastSenderId: params.creator.uid,
    updatedAt: Date.now(),
    unreadCount,
    typing: {},
    clearedAt: {},
  }

  await setDoc(chatRef, newRoom)
  return chatId
}
export const sendRoomMessage = async (params: {
  chatId: string
  sender: UserProfile
  text: string
  mediaCard?: SharedMediaCard
}) => {
  const { chatId, sender, text, mediaCard } = params
  const chatRef = doc(db, 'chats', chatId)
  const chatSnap = await getDoc(chatRef)
  if (!chatSnap.exists()) return

  const roomData = chatSnap.data() as ChatRoom
  const previewText = text.trim() || (mediaCard ? `🎬 ${mediaCard.title}` : '')

  const updates: Record<string, unknown> = {
    lastMessage: previewText,
    lastSenderId: sender.uid,
    updatedAt: Date.now(),
  }

  roomData.participants.forEach((uid) => {
    if (uid !== sender.uid) {
      updates[`unreadCount.${uid}`] = increment(1)
    }
  })

  await updateDoc(chatRef, updates)

  const msgData: Omit<ChatMessage, 'id'> = {
    senderId: sender.uid,
    senderName: sender.displayName,
    senderRole: sender.role,
    text: text.trim(),
    ...(mediaCard ? { mediaCard } : {}),
    deletedFor: [],
    readBy: [sender.uid],
    createdAt: Date.now(),
  }

  await addDoc(collection(db, 'chats', chatId, 'messages'), msgData)
}

export const sendMediaRecommendationBulk = async (params: {
  sender: UserProfile
  recipientUids: string[]
  mediaCard: SharedMediaCard
  comment?: string
}) => {
  const { sender, recipientUids, mediaCard, comment } = params
  for (const uid of recipientUids) {
    await sendDirectMessage({
      sender,
      recipientUid: uid,
      text: comment?.trim() || '',
      mediaCard,
    })
  }
}

export const sendSystemMessageBulk = async (params: {
  sender: UserProfile
  recipientUids: string[]
  title: string
  text: string
  isAnonymous: boolean
  mediaCard?: SharedMediaCard
}) => {
  const { sender, recipientUids, title, text, isAnonymous, mediaCard } = params
  const batch = writeBatch(db)

  for (const uid of recipientUids) {
    const itemRef = doc(collection(db, 'system_messages', uid, 'items'))
    const payload: Omit<SystemNotificationItem, 'id'> = {
      type: mediaCard ? 'media_recommendation' : 'admin_notice',
      title: title.trim(),
      text: text.trim(),
      ...(isAnonymous ? {} : { senderName: sender.displayName, senderRole: sender.role }),
      isAnonymous,
      ...(mediaCard ? { mediaCard } : {}),
      isRead: false,
      createdAt: Date.now(),
    }
    batch.set(itemRef, payload)
  }

  await batch.commit()
}

export const subscribeUserChats = (uid: string, callback: (chats: ChatRoom[]) => void) => {
  const q = query(collection(db, 'chats'), where('participants', 'array-contains', uid))
  return onSnapshot(q, (snap) => {
    const rooms = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ChatRoom, 'id'>) }))
      .sort((a, b) => b.updatedAt - a.updatedAt)
    callback(rooms)
  })
}

export const subscribeChatMessages = (
  chatId: string,
  callback: (messages: ChatMessage[]) => void,
) => {
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'))
  return onSnapshot(q, (snap) => {
    const msgs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMessage, 'id'>) }))
    callback(msgs)
  })
}

export const markChatAsRead = async (chatId: string, uid: string) => {
  const chatRef = doc(db, 'chats', chatId)
  const snap = await getDoc(chatRef)
  if (!snap.exists()) return
  await updateDoc(chatRef, {
    [`unreadCount.${uid}`]: 0,
  })
}

export const markMessagesAsRead = async (chatId: string, uid: string, messageIds: string[]) => {
  if (!messageIds.length) return
  const batch = writeBatch(db)
  messageIds.forEach((msgId) => {
    batch.update(doc(db, 'chats', chatId, 'messages', msgId), {
      readBy: arrayUnion(uid),
    })
  })
  await batch.commit().catch(() => {})
}
export const clearChatHistoryForUser = async (chatId: string, uid: string) => {
  const chatRef = doc(db, 'chats', chatId)
  const snap = await getDoc(chatRef)
  if (!snap.exists()) return

  const roomData = snap.data() as ChatRoom
  const now = Date.now()
  const updatedClearedAt = {
    ...(roomData.clearedAt || {}),
    [uid]: now,
  }

  const allCleared =
    !roomData.isGroup &&
    roomData.participants.length > 0 &&
    roomData.participants.every((pid) => (updatedClearedAt[pid] || 0) >= (roomData.updatedAt || 0))

  if (allCleared) {
    const messagesSnap = await getDocs(collection(db, 'chats', chatId, 'messages'))
    const docs = messagesSnap.docs
    for (let i = 0; i < docs.length; i += 450) {
      const batch = writeBatch(db)
      docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref))
      await batch.commit()
    }
    await deleteDoc(chatRef)
    return
  }

  await updateDoc(chatRef, {
    [`clearedAt.${uid}`]: now,
    [`unreadCount.${uid}`]: 0,
  })
}

export const leaveGroupChat = async (chatId: string, user: UserProfile) => {
  const chatRef = doc(db, 'chats', chatId)
  const snap = await getDoc(chatRef)
  if (!snap.exists()) return

  const roomData = snap.data() as ChatRoom
  if (!roomData.isGroup) return

  const remainingParticipants = roomData.participants.filter((id) => id !== user.uid)

  if (remainingParticipants.length < 2) {
    const messagesSnap = await getDocs(collection(db, 'chats', chatId, 'messages'))
    const docs = messagesSnap.docs
    for (let i = 0; i < docs.length; i += 450) {
      const batch = writeBatch(db)
      docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref))
      await batch.commit()
    }
    await deleteDoc(chatRef)
    return
  }

  const leaveText = `👋 ${user.displayName} покинул(а) чат`

  await updateDoc(chatRef, {
    participants: remainingParticipants,
    [`unreadCount.${user.uid}`]: deleteField(),
    [`typing.${user.uid}`]: deleteField(),
    [`clearedAt.${user.uid}`]: deleteField(),
    lastMessage: leaveText,
    lastSenderId: user.uid,
    updatedAt: Date.now(),
  })

  const sysMsg: Omit<ChatMessage, 'id'> = {
    senderId: user.uid,
    senderName: user.displayName,
    senderRole: user.role,
    text: leaveText,
    isSystem: true,
    deletedFor: [],
    readBy: [user.uid],
    createdAt: Date.now(),
  }

  await addDoc(collection(db, 'chats', chatId, 'messages'), sysMsg)
}

export const setTypingStatus = async (chatId: string, uid: string, isTyping: boolean) => {
  const chatRef = doc(db, 'chats', chatId)
  const snap = await getDoc(chatRef)
  if (!snap.exists()) return
  await updateDoc(chatRef, {
    [`typing.${uid}`]: isTyping,
  }).catch(() => {})
}

export const deleteMessageForMe = async (chatId: string, messageId: string, uid: string) => {
  await updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
    deletedFor: arrayUnion(uid),
  })
}

export const deleteMessageForEveryone = async (chatId: string, messageId: string) => {
  await deleteDoc(doc(db, 'chats', chatId, 'messages', messageId))

  const remainingSnap = await getDocs(
    query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'desc')),
  )
  const latestDoc = remainingSnap.docs[0]
  if (!latestDoc) {
    const chatRef = doc(db, 'chats', chatId)
    const chatSnap = await getDoc(chatRef)
    if (chatSnap.exists() && !(chatSnap.data() as ChatRoom).isGroup) {
      await deleteDoc(chatRef).catch(() => {})
    } else {
      await updateDoc(doc(db, 'chats', chatId), {
        lastMessage: '',
      }).catch(() => {})
    }
    return
  }

  const latestData = latestDoc.data() as Omit<ChatMessage, 'id'>
  const previewText =
    latestData.text?.trim() || (latestData.mediaCard ? `🎬 ${latestData.mediaCard.title}` : '')

  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: previewText,
    lastSenderId: latestData.senderId,
  }).catch(() => {})
}

export const editChatMessage = async (chatId: string, messageId: string, newText: string) => {
  await updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
    text: newText.trim(),
    editedAt: Date.now(),
  })
}

export const toggleMessageReaction = async (
  chatId: string,
  messageId: string,
  emoji: string,
  uid: string,
) => {
  const msgRef = doc(db, 'chats', chatId, 'messages', messageId)
  const snap = await getDoc(msgRef)
  if (!snap.exists()) return

  const data = snap.data() as ChatMessage
  const currentReactions = data.reactions || {}
  const updates: Record<string, unknown> = {}
  let alreadyHadThisEmoji = false

  for (const [key, uids] of Object.entries(currentReactions)) {
    if (Array.isArray(uids) && uids.includes(uid)) {
      if (key === emoji) {
        alreadyHadThisEmoji = true
      }
      if (uids.length <= 1) {
        updates[`reactions.${key}`] = deleteField()
      } else {
        updates[`reactions.${key}`] = arrayRemove(uid)
      }
    }
  }

  if (!alreadyHadThisEmoji) {
    updates[`reactions.${emoji}`] = arrayUnion(uid)
  }

  if (Object.keys(updates).length) {
    await updateDoc(msgRef, updates)
  }
}

export const subscribeSystemMessages = (
  uid: string,
  callback: (items: SystemNotificationItem[]) => void,
) => {
  const q = query(collection(db, 'system_messages', uid, 'items'), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SystemNotificationItem, 'id'>),
    }))
    callback(list)
  })
}

export const markSystemMessageRead = async (uid: string, itemId: string) => {
  await updateDoc(doc(db, 'system_messages', uid, 'items', itemId), { isRead: true })
}

export const deleteSystemMessage = async (uid: string, itemId: string) => {
  await deleteDoc(doc(db, 'system_messages', uid, 'items', itemId))
}
