import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/api';

export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosterCourse = ref(null); // course whose roster is displayed
  const roster = ref([]); // students enrolled in rosterCourse
  const loadingRoster = ref(false);
  const rosterError = ref('');
  const enrolling = ref(false);
  const all = ref([]); // every enrollment, used to detect duplicates early

  async function fetchAll() {
    try {
      all.value = await api.getEnrollments();
    } catch {
      // Not critical: the server still rejects duplicates.
    }
  }

  const isEnrolled = (studentId, courseId) =>
    all.value.some((e) => e.studentId === studentId && e.courseId === courseId);

  async function fetchRoster(courseId) {
    loadingRoster.value = true;
    rosterError.value = '';
    try {
      const data = await api.getCourseRoster(courseId);
      rosterCourse.value = data.course;
      roster.value = data.students;
    } catch (err) {
      rosterError.value = err.message;
      rosterCourse.value = null;
      roster.value = [];
    } finally {
      loadingRoster.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    enrolling.value = true;
    try {
      const data = await api.enroll(studentId, courseId);
      all.value = [data.enrollment, ...all.value];
      // Keep the displayed roster up to date if it is the same course.
      if (rosterCourse.value?.courseId === data.enrollment.courseId) {
        await fetchRoster(courseId);
      }
      return data;
    } finally {
      enrolling.value = false;
    }
  }

  // Called after a student is deleted (the server removes their enrollments).
  function removeStudentLocally(studentId) {
    roster.value = roster.value.filter((s) => s.studentId !== studentId);
    all.value = all.value.filter((e) => e.studentId !== studentId);
  }

  // Called after a course is deleted (the server removes its enrollments).
  function removeCourseLocally(courseId) {
    all.value = all.value.filter((e) => e.courseId !== courseId);
    if (rosterCourse.value?.courseId === courseId) {
      rosterCourse.value = null;
      roster.value = [];
    }
  }

  return {
    all,
    fetchAll,
    isEnrolled,
    rosterCourse,
    roster,
    loadingRoster,
    rosterError,
    enrolling,
    fetchRoster,
    enroll,
    removeStudentLocally,
    removeCourseLocally,
  };
});
