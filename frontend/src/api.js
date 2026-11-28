// Small HTTP client for the Express REST API.
const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the backend is running.', 0);
  }

  let data = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    throw new ApiError(data?.error ?? `Request failed with status ${response.status}`, response.status);
  }
  return data;
}

const enc = encodeURIComponent;

export const api = {
  // Students
  getStudents: (search = '') => request('GET', `/students${search ? `?search=${enc(search)}` : ''}`),
  addStudent: (student) => request('POST', '/students', student),
  deleteStudent: (studentId) => request('DELETE', `/students/${enc(studentId)}`),

  // Courses
  getCourses: () => request('GET', '/courses'),
  addCourse: (course) => request('POST', '/courses', course),
  deleteCourse: (courseId) => request('DELETE', `/courses/${enc(courseId)}`),
  getCourseRoster: (courseId) => request('GET', `/courses/${enc(courseId)}/students`),

  // Enrollments
  getEnrollments: () => request('GET', '/enrollments'),
  enroll: (studentId, courseId) => request('POST', '/enrollments', { studentId, courseId }),
};
