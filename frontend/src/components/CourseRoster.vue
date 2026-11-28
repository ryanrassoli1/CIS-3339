<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import SelectField from './SelectField.vue';
import StudentTable from './StudentTable.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const courses = useCourseStore();
const enrollments = useEnrollmentStore();
const { roster, rosterCourse, loadingRoster, rosterError } = storeToRefs(enrollments);

const selectedCourse = ref(rosterCourse.value?.courseId ?? '');
const error = ref('');

const courseOptions = computed(() =>
  courses.all.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` })),
);

// If the displayed course is deleted elsewhere, reset the selection.
watch(rosterCourse, (course) => {
  if (!course && !loadingRoster.value) selectedCourse.value = '';
});

async function listStudents() {
  error.value = selectedCourse.value ? '' : 'Please select a course.';
  if (error.value) return;
  await enrollments.fetchRoster(selectedCourse.value);
}
</script>

<template>
  <form class="roster-form" novalidate @submit.prevent="listStudents">
    <SelectField
      id="roster-course"
      v-model="selectedCourse"
      label="Select Course"
      placeholder="-- Select Course --"
      :options="courseOptions"
      :error="error"
      :disabled="courses.loading"
      required
    />
    <button type="submit" class="btn btn-primary" :disabled="loadingRoster">
      {{ loadingRoster ? 'Loading…' : 'List Students' }}
    </button>
  </form>

  <div class="roster-result" aria-live="polite">
    <StatusMessage v-if="loadingRoster" type="loading" message="Loading enrolled students…" />
    <StatusMessage v-else-if="rosterError" type="error" :message="rosterError" @retry="listStudents" />
    <template v-else-if="rosterCourse">
      <p class="roster-title">
        <strong>{{ rosterCourse.courseId }}</strong> – {{ rosterCourse.name }}
        <span class="badge">{{ roster.length }} {{ roster.length === 1 ? 'student' : 'students' }}</span>
      </p>
      <StudentTable
        v-if="roster.length"
        :students="roster"
        :show-actions="false"
        :caption="`Students enrolled in ${rosterCourse.courseId}`"
      />
      <StatusMessage v-else type="empty" message="No students are enrolled in this course yet." />
    </template>
    <StatusMessage v-else type="empty" message="Select a course and click “List Students” to see who is enrolled." />
  </div>
</template>

<style scoped>
.roster-form {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.roster-form .field {
  flex: 1 1 260px;
  margin: 0;
}
.roster-result {
  margin-top: 1.25rem;
}
.roster-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0 0 0.75rem;
}
</style>
