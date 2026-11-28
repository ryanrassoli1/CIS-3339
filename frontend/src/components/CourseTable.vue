<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: null },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrapper">
    <table class="data-table">
      <caption class="sr-only">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course Name</th>
          <th scope="col" class="col-actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.courseId">
          <td data-label="Course ID">{{ course.courseId }}</td>
          <td data-label="Course Name">{{ course.name }}</td>
          <td data-label="Action" class="col-actions">
            <button
              type="button"
              class="btn btn-danger btn-small"
              :disabled="deletingId === course.courseId"
              :aria-label="`Delete course ${course.courseId}`"
              @click="$emit('delete', course)"
            >
              {{ deletingId === course.courseId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
