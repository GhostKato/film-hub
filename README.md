# Individual project: Film Hub

## Description:

Film Hub is a website for searching and exploring movies and TV series. The platform provides a convenient interface to find, track, and manage media content, as well as personalized lists and a real-time social chat for registered users.

![Homepage](/public/readme/home-page.png)

## Features:

1. **Homepage:**
   - Animated cinema curtains, projector light effect, and intro video (skippable on click).
   - 3D Coverflow slider of trending movies and series of the day with clickable cards to open details.
   - Global search bar for movies and TV series; redirects to the search page when used.
   - Homepage opens on site start or when clicking the logo.

![Slider](/public/readme/slider.png)

2. **Search pages (Multi-Search & Filter Search):**
   - **Multi-Search:** Global text search across movies and TV series with media type filtering (`All`, `Movies`, `Series`).
   - **Filter Search:** Advanced catalog discovery by type (`Movie` or `TV series`), genre, rating (`8+`, `5–7`, `0–5`), and release year.
   - Accessed via the search icon in the header or hotkeys (`2`).

![Search](/public/readme/multi-search-page.png)

![Search](/public/readme/filter-search-page.png)

3. **Movies page:**
   - Lists of popular movies, top-rated, currently in theaters, and upcoming.
   - Quick search bar included.
   - Navigation button to the movies page (or hotkey `3`).

![Movies](/public/readme/movies-page.png)

4. **Series page:**
   - Lists of popular series, top-rated, currently airing, and airing today.
   - Quick search bar included.
   - Navigation button to the series page (or hotkey `4`).

![Series](/public/readme/series-page.png)

5. **Collections page:**
   - Recommended movies and series curated by the featured Cinephile or Film Hub owner.
   - User’s `Favorites` and `Watch Later` lists.
   - Filtering by title, type, genre, rating, release year, and sorting (by release date, date added, or alphabetically `A–Z` / `Z–A`).
   - Navigation button to collections (or hotkey `5`).

![Collections](/public/readme/collection-page.png)

6. **Media page:**
   - Detailed information about a movie or TV series: dynamic backdrop, rating, release date, studios, runtime, countries, genres, and overview.
   - Watch official YouTube trailers directly on the page (prioritizing the selected interface language).
   - Buttons to add/remove from user lists (`Favorites`, `Watch Later`), share link, or recommend directly to friends.
   - Lists of cast, production crew, and expandable user reviews.

![Media](/public/readme/media-page.png)

7. **Person page:**
   - Biography, birth details, and full filmography of movies and series the person participated in.

![Person](/public/readme/person-page.png)

8. **Site menu & Navigation:**
   - User authentication: registration, login/logout, and profile editing (nickname, email, password).
   - Language switching (`EN`, `UA`, `RU`) that updates both UI and `TMDB API` data, including trailer audio.
   - Saved data for non-authenticated users is stored locally (`LocalStorage`) and automatically merges with the cloud upon login.
   - Keyboard shortcuts (`1–5` for quick page navigation, `Esc` to close modals, `Left/Right` arrows for pagination).

![Header](/public/readme/header.png)

![Loginization](/public/readme/loginization.png)

![Edit-user](/public/readme/edit-user.png)

9. **Chat & Notifications:**
   - Draggable and expandable real-time chat widget for direct and group chats with typing indicators, read receipts, emoji picker, reactions, and message editing/deletion.
   - Friend system with nickname search, friend requests, user blocking, and direct media card recommendations.
   - System notifications for today's media releases (from user lists) and administrative broadcasts with sound alerts.
   - Role-based permissions (`Owner`, `Showrunner`, `Director`, `Screenwriter`, `Critic`, `Viewer`), `online`/`invisible` stealth mode, and Featured Cinephile assignment.

![Chat](/public/readme/chat.png)

## Color coding:

- **Release date:**
  - Purple — upcoming
  - Blue — released today
  - Green — released yesterday or earlier
- **Rating:**
  - Green — `8–10`
  - Orange — `5–7`
  - Red — `0–4`

## Stages of implementation:

1. **Interface design:**
   - Develop glassmorphism layouts and dynamic page color themes for homepage, search, movies, series, collections, media, and person pages.
   - Choose color scheme and typography.
   - Create intuitive navigation, responsive header, and modal menus.

2. **Functionality development:**
   - Integrate `TMDB API` for fetching movies, series, trailers, credits, and reviews.
   - Implement user authentication, cloud collections, and real-time chat using `Firebase` (`Auth` & `Firestore`).
   - Local storage for unauthenticated users and automatic sync for authenticated ones.
   - Search, filtering, and sorting features for movies, series, and collections.
   - Language switching for UI and `API` data.
   - Color coding for ratings and release dates.

![Search-filter](/public/readme/search-filter.png)

3. **Testing:**
   - Test all pages, hotkeys, and chat features across devices.
   - Ensure smooth `API` integration and real-time data synchronization.

4. **Launch and support:**
   - Publish the site with `PWA` support for mobile and desktop installation.
   - Monitor and update features based on user feedback.

## Advantages of using:

- Quick access to movies and TV series information.
- Personalized lists for favorites, watch later, and recommended content.
- Filtering and sorting by type, genre, rating, release year, and title.
- Real-time social features: friend system, direct/group chats, and instant movie recommendations.
- Sync of local data with the cloud for authenticated users.
- Language switching (`EN` / `UA` / `RU`) for UI and `API` data, including trailer audio.
- Color coding for easy visual perception of ratings and release dates.
- Detailed information about media, trailers, reviews, and people involved.
- Responsive and adaptive `PWA` design for different devices.

## Technologies used:

1. **Programming languages:**
   - `JavaScript`
   - `TypeScript`

2. **Frameworks and Libraries:**
   - `Vue.js 3` (Composition API)
   - `Pinia`
   - `Vue Router`
   - `Vue I18n`
   - `VeeValidate` & `Yup`
   - `Swiper`
   - `Vite` & `vite-plugin-pwa`

3. **Databases & Storage:**
   - `Firebase` (`Authentication`, `Cloud Firestore`)

4. **API Integration:**
   - `Axios`
   - `TMDB API` for movies, TV series, trailers, and reviews

5. **Safety:**
   - `HTTPS`
   - `Firebase Authentication` & reauthentication for profile updates

6. **Other technologies:**
   - `Git`
   - `LocalStorage` for unauthenticated users
   - `Web Audio API` for notification sounds

7. **Adaptability:**
   - `CSS Media Queries`
   - `Flexbox`
   - `Grid`
   - `Glassmorphism UI`

---

Film Hub provides a convenient and interactive platform for discovering movies and TV series. It offers detailed media information, personalized lists, search and filtering capabilities, real-time chat with friends, and user-friendly navigation. Data synchronization and adaptive design ensure a smooth experience on all devices.
