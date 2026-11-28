import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@/api';
import { useEnrollmentStore } from './enrollments';

export const useCourseStore = defineStore('courses', () => {
  const all = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const saving = ref(false);
  const deletingId = ref(null);
  const loadError = ref('');

  const count = computed(() => all.value.length);

  async function fetchAll() {
    loading.value = true;
    loadError.value = '';
    try {
      all.value = await api.getCourses();
      loaded.value = true;
    } catch (err) {
      loadError.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function add(course) {
    saving.value = true;
    try {
      const data = await api.addCourse(course);
      all.value = [...all.value, data.course].sort((a, b) => a.courseId.localeCompare(b.courseId));
      return data;
    } finally {
      saving.value = false;
    }
  }

  async function remove(courseId) {
    deletingId.value = courseId;
    try {
      const data = await api.deleteCourse(courseId);
      all.value = all.value.filter((c) => c.courseId !== courseId);
      useEnrollmentStore().removeCourseLocally(courseId);
      return data;
    } finally {
      deletingId.value = null;
    }
  }

  return { all, loading, loaded, saving, deletingId, loadError, count, fetchAll, add, remove };
});
