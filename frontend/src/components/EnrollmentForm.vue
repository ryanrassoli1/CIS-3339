<script setup>
import { computed, reactive, ref } from 'vue';
import { storeToRefs } from 'pinia';
import SelectField from './SelectField.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const students = useStudentStore();
const courses = useCourseStore();
const enrollments = useEnrollmentStore();
const notifications = useNotificationStore();
const { enrolling } = storeToRefs(enrollments);

const studentId = ref('');
const courseId = ref('');
const errors = reactive({ student: '', course: '' });

const studentOptions = computed(() =>
  students.all.map((s) => ({ value: s.studentId, label: `${s.name} (${s.studentId})` })),
);
const courseOptions = computed(() =>
  courses.all.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` })),
);
const loading = computed(() => students.loadingAll || courses.loading);

async function onSubmit() {
  errors.student = studentId.value ? '' : 'Please select a student.';
  errors.course = courseId.value ? '' : 'Please select a course.';
  if (errors.student || errors.course) return;

  if (enrollments.isEnrolled(studentId.value, courseId.value)) {
    const student = students.all.find((s) => s.studentId === studentId.value);
    notifications.error(`${student?.name ?? 'This student'} is already enrolled in ${courseId.value}`);
    return;
  }

  try {
    const data = await enrollments.enroll(studentId.value, courseId.value);
    notifications.success(data.message);
    studentId.value = '';
  } catch (err) {
    notifications.error(err.message);
  }
}
</script>

<template>
  <form class="form-grid" novalidate @submit.prevent="onSubmit">
    <SelectField
      id="enroll-student"
      v-model="studentId"
      label="Select Student"
      placeholder="-- Select Student --"
      :options="studentOptions"
      :error="errors.student"
      :disabled="loading"
      required
    />
    <SelectField
      id="enroll-course"
      v-model="courseId"
      label="Select Course"
      placeholder="-- Select Course --"
      :options="courseOptions"
      :error="errors.course"
      :disabled="loading"
      required
    />
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="enrolling || loading">
        {{ enrolling ? 'Enrolling…' : 'Enroll Student' }}
      </button>
    </div>
  </form>
</template>
