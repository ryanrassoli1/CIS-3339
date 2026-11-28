<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
import StudentSearchForm from '@/components/StudentSearchForm.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentTable from '@/components/StudentTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { useConfirmStore } from '@/stores/confirm';

const students = useStudentStore();
const notifications = useNotificationStore();
const confirm = useConfirmStore();
const { results, lastQuery, searching, deletingId, count, loadError } = storeToRefs(students);

const emptyMessage = computed(() => {
  if (lastQuery.value === null) return 'Search for a student or click “Show All” to display results here.';
  if (lastQuery.value === '') return 'No students have been added yet.';
  return `No student found matching “${lastQuery.value}”.`;
});

onMounted(() => {
  // Loaded so the duplicate-ID check and student count are available.
  students.fetchAll();
});

async function onDelete(student) {
  const ok = await confirm.ask({
    title: 'Delete student?',
    message: `Delete ${student.name} (${student.studentId})? All of this student's enrollments will also be removed.`,
    confirmLabel: 'Delete',
  });
  if (!ok) return;

  try {
    const data = await students.remove(student.studentId);
    const extra = data.enrollmentsRemoved ? ` ${data.enrollmentsRemoved} enrollment(s) removed.` : '';
    notifications.success(`Student ${student.name} deleted successfully.${extra}`);
  } catch (err) {
    notifications.error(err.message);
  }
}
</script>

<template>
  <PageHeader title="Students" subtitle="Search, add, and remove students." />

  <StatusMessage v-if="loadError" type="error" :message="loadError" class="page-alert" @retry="students.fetchAll" />

  <div class="grid-2">
    <BaseCard title="Search for a Student" heading-id="search-heading">
      <StudentSearchForm />
    </BaseCard>

    <BaseCard title="Add a Student" heading-id="add-student-heading">
      <StudentForm />
    </BaseCard>
  </div>

  <BaseCard title="Results" heading-id="results-heading" class="section-gap">
    <template #actions>
      <span class="badge" :title="`${count} students in total`">{{ count }} total</span>
    </template>
    <StatusMessage v-if="searching" type="loading" message="Searching…" />
    <StudentTable
      v-else-if="results.length"
      :students="results"
      :deleting-id="deletingId"
      caption="Student search results"
      @delete="onDelete"
    />
    <StatusMessage v-else type="empty" :message="emptyMessage" />
  </BaseCard>
</template>
