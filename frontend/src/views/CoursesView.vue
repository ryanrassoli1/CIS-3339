<script setup>
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { useConfirmStore } from '@/stores/confirm';

const courses = useCourseStore();
const notifications = useNotificationStore();
const confirm = useConfirmStore();
const { all, loading, loadError, deletingId, count } = storeToRefs(courses);

onMounted(() => {
  courses.fetchAll();
});

async function onDelete(course) {
  const ok = await confirm.ask({
    title: 'Delete course?',
    message: `Delete ${course.courseId} – ${course.name}? All enrollments in this course will also be removed.`,
    confirmLabel: 'Delete',
  });
  if (!ok) return;

  try {
    const data = await courses.remove(course.courseId);
    const extra = data.enrollmentsRemoved ? ` ${data.enrollmentsRemoved} enrollment(s) removed.` : '';
    notifications.success(`Course ${course.courseId} deleted successfully.${extra}`);
  } catch (err) {
    notifications.error(err.message);
  }
}
</script>

<template>
  <PageHeader title="Courses" subtitle="Add, list, and remove courses." />

  <div class="grid-sidebar">
    <BaseCard title="Add a Course" heading-id="add-course-heading">
      <CourseForm />
    </BaseCard>

    <BaseCard title="Courses List" heading-id="courses-list-heading">
      <template #actions>
        <span class="badge">{{ count }} total</span>
        <button type="button" class="btn btn-secondary btn-small" :disabled="loading" @click="courses.fetchAll">
          {{ loading ? 'Loading…' : 'List Courses' }}
        </button>
      </template>
      <StatusMessage v-if="loading && !all.length" type="loading" message="Loading courses…" />
      <StatusMessage v-else-if="loadError" type="error" :message="loadError" @retry="courses.fetchAll" />
      <CourseTable v-else-if="all.length" :courses="all" :deleting-id="deletingId" @delete="onDelete" />
      <StatusMessage v-else type="empty" message="No courses yet. Add your first course using the form." />
    </BaseCard>
  </div>
</template>
