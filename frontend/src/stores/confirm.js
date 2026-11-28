import { defineStore } from 'pinia';
import { ref } from 'vue';

// Promise-based confirmation dialog shared by every view.
export const useConfirmStore = defineStore('confirm', () => {
  const open = ref(false);
  const title = ref('');
  const message = ref('');
  const confirmLabel = ref('Confirm');
  let resolver = null;

  function ask(options) {
    title.value = options.title ?? 'Are you sure?';
    message.value = options.message ?? '';
    confirmLabel.value = options.confirmLabel ?? 'Confirm';
    open.value = true;
    return new Promise((resolve) => {
      resolver = resolve;
    });
  }

  function respond(answer) {
    open.value = false;
    resolver?.(answer);
    resolver = null;
  }

  return { open, title, message, confirmLabel, ask, respond };
});
