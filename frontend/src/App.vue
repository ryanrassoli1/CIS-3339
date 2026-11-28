<script setup>
import AppHeader from '@/components/AppHeader.vue';
import ToastContainer from '@/components/ToastContainer.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
</script>

<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <AppHeader />
  <main id="main-content" class="container main-content" tabindex="-1">
    <RouterView />
  </main>
  <footer class="app-footer">
    <div class="container">CIS 3339 · Student Management System</div>
  </footer>
  <ToastContainer />
  <ConfirmDialog />
</template>
