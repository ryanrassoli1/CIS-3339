<script setup>
defineProps({
  type: { type: String, default: 'empty' }, // loading | empty | error
  message: { type: String, default: '' },
});
defineEmits(['retry']);
</script>

<template>
  <div class="status" :class="`status-${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <span v-if="type === 'loading'" class="spinner" aria-hidden="true"></span>
    <span v-else class="status-icon" aria-hidden="true">{{ type === 'error' ? '⚠' : 'ℹ' }}</span>
    <span>{{ message }}</span>
    <button v-if="type === 'error'" type="button" class="btn btn-small btn-secondary" @click="$emit('retry')">
      Retry
    </button>
  </div>
</template>

<style scoped>
.status {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  padding: 1rem;
  border-radius: 8px;
  background: var(--color-bg);
  color: var(--color-muted);
  border: 1px dashed var(--color-border);
}
.status-error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
  border: 1px solid var(--color-danger);
}
.spinner {
  width: 18px;
  height: 18px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
