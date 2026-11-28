<script setup>
defineProps({
  title: { type: String, default: '' },
  headingId: { type: String, default: undefined },
});
</script>

<template>
  <section class="card" :aria-labelledby="title ? headingId : undefined">
    <div v-if="title || $slots.actions" class="card-header">
      <h2 v-if="title" :id="headingId">{{ title }}</h2>
      <div v-if="$slots.actions" class="card-actions"><slot name="actions" /></div>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 1px 3px rgb(0 0 0 / 6%);
  min-width: 0;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
h2 {
  margin: 0;
  font-size: 1.2rem;
}
.card-actions {
  display: flex;
  gap: 0.5rem;
}
</style>
