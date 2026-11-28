<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];

const menuOpen = ref(false);
const route = useRoute();

// Close the mobile menu after navigating.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  },
);
</script>

<template>
  <header class="app-header">
    <div class="container header-inner">
      <RouterLink to="/students" class="brand" aria-label="Student Management System home">
        <span class="brand-mark" aria-hidden="true">SM</span>
        <span class="brand-text">Student Management</span>
      </RouterLink>

      <button
        type="button"
        class="menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="main-nav"
        @click="menuOpen = !menuOpen"
      >
        <span class="sr-only">Toggle navigation</span>
        <span class="bar" aria-hidden="true"></span>
        <span class="bar" aria-hidden="true"></span>
        <span class="bar" aria-hidden="true"></span>
      </button>

      <nav id="main-nav" class="main-nav" :class="{ open: menuOpen }" aria-label="Main navigation">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link">
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-primary);
  color: #fff;
  box-shadow: 0 2px 6px rgb(0 0 0 / 15%);
  position: sticky;
  top: 0;
  z-index: 20;
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 64px;
  flex-wrap: wrap;
}
.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.15rem;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #fff;
  color: var(--color-primary);
  font-size: 0.95rem;
}
.main-nav {
  display: flex;
  gap: 0.25rem;
}
.nav-link {
  color: #fff;
  text-decoration: none;
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  font-weight: 500;
}
.nav-link:hover {
  background: rgb(255 255 255 / 15%);
}
.nav-link.active {
  background: #fff;
  color: var(--color-primary);
}
.nav-link:focus-visible,
.brand:focus-visible,
.menu-toggle:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
}
.menu-toggle {
  display: none;
  background: transparent;
  border: 1px solid rgb(255 255 255 / 60%);
  border-radius: 6px;
  padding: 0.5rem;
  cursor: pointer;
}
.bar {
  display: block;
  width: 22px;
  height: 2px;
  background: #fff;
  margin: 4px 0;
}

@media (max-width: 640px) {
  .menu-toggle {
    display: block;
  }
  .main-nav {
    display: none;
    flex-direction: column;
    width: 100%;
    padding-bottom: 0.75rem;
  }
  .main-nav.open {
    display: flex;
  }
}
</style>
