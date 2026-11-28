<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const students = useStudentStore();
const notifications = useNotificationStore();
const { searching } = storeToRefs(students);

const query = ref('');

async function onSearch() {
  try {
    const found = await students.search(query.value);
    if (query.value.trim() && found.length === 0) {
      notifications.notify(`No student found matching "${query.value.trim()}".`);
    }
  } catch (err) {
    notifications.error(err.message);
  }
}

async function showAll() {
  query.value = '';
  await onSearch();
}
</script>

<template>
  <form class="search-form" role="search" @submit.prevent="onSearch">
    <label for="student-search" class="sr-only">Student name or ID</label>
    <input
      id="student-search"
      v-model="query"
      type="search"
      placeholder="Search by name or student ID"
      autocomplete="off"
    />
    <button type="submit" class="btn btn-primary" :disabled="searching">
      {{ searching ? 'Searching…' : 'Search' }}
    </button>
    <button type="button" class="btn btn-secondary" :disabled="searching" @click="showAll">Show All</button>
  </form>
</template>

<style scoped>
.search-form {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.search-form input {
  flex: 1 1 220px;
}
</style>
