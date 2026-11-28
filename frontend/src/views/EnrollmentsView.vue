<script setup>
import { computed, onMounted } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import BaseCard from '@/components/BaseCard.vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const students = useStudentStore();
const courses = useCourseStore();
const enrollments = useEnrollmentStore();

const loadError = computed(() => students.loadError || courses.loadError);
const missingData = computed(
  () => !students.loadingAll && !courses.loading && !loadError.value && (!students.count || !courses.count),
);

function loadData() {
  students.fetchAll();
  courses.fetchAll();
  enrollments.fetchAll();
}

onMounted(loadData);
</script>

<template>
  <PageHeader title="Enrollments" subtitle="Enroll students in courses and view course rosters." />

  <StatusMessage v-if="loadError" type="error" :message="loadError" class="page-alert" @retry="loadData" />
  <StatusMessage
    v-else-if="missingData"
    type="empty"
    class="page-alert"
    message="You need at least one student and one course before you can create an enrollment."
  />

  <div class="grid-sidebar">
    <BaseCard title="Enroll Student in Course" heading-id="enroll-heading">
      <EnrollmentForm />
      <p class="muted small">
        Need to add someone first?
        <RouterLink to="/students">Add a student</RouterLink> or
        <RouterLink to="/courses">add a course</RouterLink>.
      </p>
    </BaseCard>

    <BaseCard title="Students in Course" heading-id="roster-heading">
      <CourseRoster />
    </BaseCard>
  </div>
</template>
