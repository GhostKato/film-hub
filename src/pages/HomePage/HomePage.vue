<template>
  <div class="container" @click="skipIntro">
    <ICurtains :isOpen="isOpen" />
    <IProjector :hideProjector="hideProjector" />
    <IVideo />
    <div class="background-image">
      <ISlider :visibilityTrendingSlider="visibilityTrendingSlider" />
      <div class="main-hello" :class="{ visible: visibilityMainHello }">
        <h1 class="main-title">{{ $t('home_page.title') }}</h1>
        <SearchBar />
      </div>
      <IFooter class="home-footer" :class="{ visible: visibilityMainHello }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import ICurtains from './components/ICurtains.vue'
import IProjector from './components/IProjector.vue'
import IVideo from './components/IVideo.vue'
import ISlider from './components/ISlider.vue'
import SearchBar from '@/components/SearchBar/SearchBar.vue'
import IFooter from './components/IFooter.vue'

const INTRO_SEEN_KEY = 'film_hub_home_intro_seen'

const alreadySeen = sessionStorage.getItem(INTRO_SEEN_KEY) === '1'

const isOpen = ref(alreadySeen)
const hideProjector = ref(alreadySeen)
const visibilityMainHello = ref(alreadySeen)
const visibilityTrendingSlider = ref(alreadySeen)

let openTimer: ReturnType<typeof setTimeout> | null = null
let revealTimer: ReturnType<typeof setTimeout> | null = null

const finishIntro = () => {
  isOpen.value = true
  hideProjector.value = true
  visibilityMainHello.value = true
  visibilityTrendingSlider.value = true
  sessionStorage.setItem(INTRO_SEEN_KEY, '1')
}

const skipIntro = () => {
  if (visibilityMainHello.value) return
  if (openTimer) clearTimeout(openTimer)
  if (revealTimer) clearTimeout(revealTimer)
  finishIntro()
}

onMounted(() => {
  if (alreadySeen) return

  openTimer = setTimeout(() => {
    isOpen.value = true
  }, 400)

  revealTimer = setTimeout(() => {
    finishIntro()
  }, 2400)
})

onUnmounted(() => {
  if (openTimer) clearTimeout(openTimer)
  if (revealTimer) clearTimeout(revealTimer)
})
</script>

<style scoped>
.container {
  position: relative;
  width: 100%;
  height: calc(100vh - 100px);
  overflow: hidden;
}

.background-image {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding-top: clamp(6px, 1.4vh, 22px);
  background: url('@/assets/images/background.jpg') center / cover no-repeat;
}

.main-hello {
  position: relative;
  z-index: 15;
  flex: 1;
  width: 100%;
  max-width: 780px;
  padding: clamp(4px, 1vh, 16px) 16px clamp(14px, 3vh, 36px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  opacity: 0;
  transition: opacity 1.1s ease-in-out;
}

.main-hello.visible {
  opacity: 1;
}

.main-title {
  margin: 0;
  text-align: center;
  font-size: clamp(22px, 2.3vw, 38px);
  font-weight: 800;
  color: var(--color-white);
  text-shadow:
    0 2px 10px rgba(0, 0, 0, 0.95),
    0 0 24px rgba(0, 0, 0, 0.85);
}

.home-footer {
  width: 100%;
  opacity: 0;
  transition: opacity 1.1s ease-in-out;
}

.home-footer.visible {
  opacity: 1;
}

/* Адаптация под Full HD (1920x1080) с панелью задач и шапкой браузера */
@media (max-height: 960px) and (min-width: 1024px) {
  .background-image {
    padding-top: 4px;
  }

  .main-hello {
    padding-top: 0;
    padding-bottom: 18px;
    margin-top: -12px;
  }

  .main-title {
    font-size: clamp(24px, 2vw, 32px);
  }
}
</style>
