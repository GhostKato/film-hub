<template>
  <div class="big-btn-container" v-if="variant === 'full'">
    <IButton
      variant="big-btn-collection"
      :class="['btn-favorite', { 'is-favorite': isFavorite(media.id) }]"
      @click="toggleFavorite(media)"
    >
      {{
        isFavorite(media.id) ? $t('media_page.remove_favorites') : $t('media_page.add_favorites')
      }}
    </IButton>

    <IButton
      variant="big-btn-collection"
      :class="['btn-watch-later', { 'is-watch-later': isWatchLater(media.id) }]"
      @click="toggleWatchLater(media)"
    >
      {{
        isWatchLater(media.id)
          ? $t('media_page.remove_watch_later')
          : $t('media_page.add_watch_later')
      }}
    </IButton>
  </div>

  <div class="small-btn-container" v-else>
    <div class="small-btn-item">
      <IButton variant="small-btn-collection" @click.stop="toggleFavorite(media)">
        <Heart
          :size="22"
          :fill="isFavorite(media.id) ? 'currentColor' : 'none'"
          :class="{ active: isFavorite(media.id) }"
        />
      </IButton>
    </div>

    <div class="small-btn-item">
      <IButton variant="small-btn-collection" @click.stop="toggleWatchLater(media)">
        <MonitorPlay
          :size="22"
          :fill="isWatchLater(media.id) ? 'currentColor' : 'none'"
          :class="{ active: isWatchLater(media.id) }"
        />
      </IButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useMediaStore } from '@/stores/media'
import IButton from '@/components/IButton/IButton.vue'
import { Heart, MonitorPlay } from 'lucide-vue-next'
import type { FirebaseItemType } from '@/types/media'

const { media, variant = 'compact' } = defineProps<{
  media: FirebaseItemType
  variant?: 'full' | 'compact'
}>()

const mediaStore = useMediaStore()

const resolvedType = computed<'movie' | 'tv'>(() => {
  if (media.media_type === 'tv' || media.media_type === 'movie') {
    return media.media_type
  }
  return media.first_air_date || (media.name && !media.title) ? 'tv' : 'movie'
})

const isFavorite = (id: number) => {
  return mediaStore
    .favoriteList()
    .some((item) => item.id === id && item.media_type === resolvedType.value)
}

const isWatchLater = (id: number) => {
  return mediaStore
    .watchLaterList()
    .some((item) => item.id === id && item.media_type === resolvedType.value)
}

const toggleFavorite = (item: FirebaseItemType) => {
  mediaStore.toggleMedia({ ...item, media_type: resolvedType.value }, 'favorite')
}

const toggleWatchLater = (item: FirebaseItemType) => {
  mediaStore.toggleMedia({ ...item, media_type: resolvedType.value }, 'watch_later')
}
</script>

<style scoped>
.big-btn-container {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}
.small-btn-container {
  position: absolute;
  top: 3px;
  right: 3px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.small-btn-item {
  display: flex;
  align-items: center;
  gap: 5px;
}
.small-btn-item svg {
  color: var(--color-white);
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.85));
  transition: color 0.3s ease;
}

.small-btn-item svg.active {
  color: var(--color-red);
}
.small-btn-item:hover svg {
  color: var(--color-hover);
}
@media (min-width: 768px) {
  .big-btn-container {
    justify-content: flex-start;
  }
}
</style>
