import { defineStore } from 'pinia';
import { ref } from 'vue';

// App-wide success / error messages shown as toasts.
export const useNotificationStore = defineStore('notifications', () => {
  const items = ref([]);
  let nextId = 1;

  function dismiss(id) {
    items.value = items.value.filter((item) => item.id !== id);
  }

  function notify(message, type = 'info', timeout = 4500) {
    const id = nextId++;
    items.value.push({ id, message, type });
    if (timeout > 0) setTimeout(() => dismiss(id), timeout);
    return id;
  }

  const success = (message) => notify(message, 'success');
  const error = (message) => notify(message, 'error', 7000);

  return { items, notify, success, error, dismiss };
});
