<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
});
</script>

<template>
  <div class="page-header">
    <h1>{{ title }}</h1>
    <p v-if="subtitle">{{ subtitle }}</p>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: 1.5rem;
}
h1 {
  margin: 0;
  font-size: clamp(1.6rem, 4vw, 2.1rem);
}
p {
  margin: 0.35rem 0 0;
  color: var(--color-muted);
}
</style>
