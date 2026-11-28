<script setup>
defineProps({
  students: { type: Array, required: true },
  deletingId: { type: String, default: null },
  showActions: { type: Boolean, default: true },
  caption: { type: String, default: '' },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrapper">
    <table class="data-table">
      <caption v-if="caption" class="sr-only">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="showActions" scope="col" class="col-actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.studentId">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP">{{ student.zip }}</td>
          <td v-if="showActions" data-label="Action" class="col-actions">
            <button
              type="button"
              class="btn btn-danger btn-small"
              :disabled="deletingId === student.studentId"
              :aria-label="`Delete student ${student.name}`"
              @click="$emit('delete', student)"
            >
              {{ deletingId === student.studentId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
