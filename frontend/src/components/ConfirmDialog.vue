<script setup>
import { nextTick, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useConfirmStore } from '@/stores/confirm';

const store = useConfirmStore();
const { open, title, message, confirmLabel } = storeToRefs(store);
const dialog = ref(null);
const cancelButton = ref(null);

watch(open, async (isOpen) => {
  if (!dialog.value) return;
  if (isOpen) {
    dialog.value.showModal();
    await nextTick();
    cancelButton.value?.focus();
  } else if (dialog.value.open) {
    dialog.value.close();
  }
});

// Escape key or closing the dialog counts as "cancel".
function onClose() {
  if (open.value) store.respond(false);
}
</script>

<template>
  <dialog
    ref="dialog"
    class="confirm-dialog"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
    @close="onClose"
  >
    <h2 id="confirm-title">{{ title }}</h2>
    <p id="confirm-message">{{ message }}</p>
    <div class="dialog-actions">
      <button ref="cancelButton" type="button" class="btn btn-secondary" @click="store.respond(false)">Cancel</button>
      <button type="button" class="btn btn-danger" @click="store.respond(true)">{{ confirmLabel }}</button>
    </div>
  </dialog>
</template>

<style scoped>
.confirm-dialog {
  border: none;
  border-radius: 12px;
  padding: 1.5rem;
  width: min(420px, calc(100vw - 2rem));
  box-shadow: 0 12px 40px rgb(0 0 0 / 30%);
}
.confirm-dialog::backdrop {
  background: rgb(15 23 42 / 50%);
}
h2 {
  margin: 0 0 0.5rem;
  font-size: 1.25rem;
}
p {
  margin: 0 0 1.25rem;
  color: var(--color-muted);
}
.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
