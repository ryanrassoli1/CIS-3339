<script setup>
import { reactive } from 'vue';
import { storeToRefs } from 'pinia';
import FormField from './FormField.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { validateCourse } from '@/validation';

const courses = useCourseStore();
const notifications = useNotificationStore();
const { saving } = storeToRefs(courses);

const emptyForm = () => ({ courseId: '', name: '' });
const form = reactive(emptyForm());
const errors = reactive({});

function setErrors(newErrors) {
  Object.keys(errors).forEach((key) => delete errors[key]);
  Object.assign(errors, newErrors);
}

async function onSubmit() {
  const validation = validateCourse(form);
  const normalizedId = form.courseId.trim().toUpperCase();
  if (courses.all.some((c) => c.courseId === normalizedId)) {
    validation.courseId = `A course with ID ${normalizedId} already exists.`;
  }
  setErrors(validation);
  if (Object.keys(validation).length) {
    const messages = Object.values(validation);
    notifications.error(messages.length === 1 ? messages[0] : 'Please fix the highlighted fields.');
    return;
  }

  try {
    const data = await courses.add({ ...form });
    notifications.success(`Course ${data.course.courseId} added successfully.`);
    Object.assign(form, emptyForm());
    setErrors({});
  } catch (err) {
    if (err.status === 409) setErrors({ courseId: err.message });
    notifications.error(err.message);
  }
}
</script>

<template>
  <form class="form-grid" novalidate @submit.prevent="onSubmit">
    <FormField id="course-id" v-model="form.courseId" label="Course ID" :error="errors.courseId" placeholder="e.g. CIS 3339" required />
    <FormField id="course-name" v-model="form.name" label="Course Name" :error="errors.name" placeholder="e.g. Enterprise Applications Development" required />
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">{{ saving ? 'Adding…' : 'Add Course' }}</button>
    </div>
  </form>
</template>
