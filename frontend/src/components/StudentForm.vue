<script setup>
import { reactive } from 'vue';
import { storeToRefs } from 'pinia';
import FormField from './FormField.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { validateStudent } from '@/validation';

const students = useStudentStore();
const notifications = useNotificationStore();
const { saving } = storeToRefs(students);

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const errors = reactive({});

function setErrors(newErrors) {
  Object.keys(errors).forEach((key) => delete errors[key]);
  Object.assign(errors, newErrors);
}

async function onSubmit() {
  const validation = validateStudent(form);
  if (students.all.some((s) => s.studentId === form.studentId.trim())) {
    validation.studentId = `A student with ID ${form.studentId.trim()} already exists.`;
  }
  setErrors(validation);
  if (Object.keys(validation).length) {
    const messages = Object.values(validation);
    notifications.error(messages.length === 1 ? messages[0] : 'Please fix the highlighted fields.');
    return;
  }

  try {
    const data = await students.add({ ...form });
    notifications.success(`Student ${data.student.name} (${data.student.studentId}) added successfully.`);
    Object.assign(form, emptyForm());
    setErrors({});
  } catch (err) {
    if (err.status === 409) setErrors({ studentId: err.message });
    notifications.error(err.message);
  }
}
</script>

<template>
  <form class="form-grid" novalidate @submit.prevent="onSubmit">
    <FormField id="student-name" v-model="form.name" label="Name" :error="errors.name" autocomplete="name" placeholder="e.g. John" required />
    <FormField id="student-id" v-model="form.studentId" label="Student ID" :error="errors.studentId" inputmode="numeric" placeholder="e.g. 1001" required />
    <FormField id="student-phone" v-model="form.phone" label="Phone" type="tel" :error="errors.phone" autocomplete="tel" placeholder="e.g. 555-1234" required />
    <FormField id="student-zip" v-model="form.zip" label="ZIP Code" :error="errors.zip" inputmode="numeric" autocomplete="postal-code" placeholder="e.g. 77001" required />
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">{{ saving ? 'Adding…' : 'Add Student' }}</button>
    </div>
  </form>
</template>
