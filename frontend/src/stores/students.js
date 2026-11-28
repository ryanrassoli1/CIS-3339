import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@/api';
import { useEnrollmentStore } from './enrollments';

export const useStudentStore = defineStore('students', () => {
  const all = ref([]); // every student, used by selects
  const results = ref([]); // students displayed on the Students page
  const lastQuery = ref(null); // null = no search performed yet
  const loadingAll = ref(false);
  const searching = ref(false);
  const saving = ref(false);
  const deletingId = ref(null);
  const loadError = ref('');

  const count = computed(() => all.value.length);

  async function fetchAll() {
    loadingAll.value = true;
    loadError.value = '';
    try {
      all.value = await api.getStudents();
    } catch (err) {
      loadError.value = err.message;
    } finally {
      loadingAll.value = false;
    }
  }

  async function search(query) {
    searching.value = true;
    try {
      results.value = await api.getStudents(query.trim());
      lastQuery.value = query.trim();
      return results.value;
    } finally {
      searching.value = false;
    }
  }

  async function add(student) {
    saving.value = true;
    try {
      const data = await api.addStudent(student);
      all.value = [...all.value, data.student].sort((a, b) => a.name.localeCompare(b.name));
      results.value = [data.student];
      lastQuery.value = null;
      return data;
    } finally {
      saving.value = false;
    }
  }

  async function remove(studentId) {
    deletingId.value = studentId;
    try {
      const data = await api.deleteStudent(studentId);
      all.value = all.value.filter((s) => s.studentId !== studentId);
      results.value = results.value.filter((s) => s.studentId !== studentId);
      useEnrollmentStore().removeStudentLocally(studentId);
      return data;
    } finally {
      deletingId.value = null;
    }
  }

  return {
    all,
    results,
    lastQuery,
    loadingAll,
    searching,
    saving,
    deletingId,
    loadError,
    count,
    fetchAll,
    search,
    add,
    remove,
  };
});
