import { Router } from 'express';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();

const clean = (value) => (typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim());

const toDto = (c) => ({ _id: c._id, courseId: c.courseId, name: c.name });

async function findCourseOr404(courseId) {
  const course = await Course.findOne({ courseId: clean(courseId).toUpperCase() });
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

// GET /api/courses -> list all courses
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const courses = await Course.find().sort({ courseId: 1 }).lean();
    res.json(courses.map(toDto));
  }),
);

// POST /api/courses -> create a course
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const data = { courseId: clean(body.courseId).toUpperCase(), name: clean(body.name) };

    const missing = Object.entries({ 'Course ID': data.courseId, 'Course name': data.name })
      .filter(([, value]) => !value)
      .map(([label]) => label);
    if (missing.length) {
      throw new HttpError(400, `Required field(s) missing: ${missing.join(', ')}`);
    }

    if (await Course.exists({ courseId: data.courseId })) {
      throw new HttpError(409, `A course with ID ${data.courseId} already exists`);
    }

    const course = await Course.create(data);
    res.status(201).json({ message: 'Course added successfully', course: toDto(course) });
  }),
);

// GET /api/courses/:courseId/students -> roster of students enrolled in a course
router.get(
  '/:courseId/students',
  asyncHandler(async (req, res) => {
    const course = await findCourseOr404(req.params.courseId);
    const enrollments = await Enrollment.find({ course: course._id }).populate('student').lean();
    const students = enrollments
      .filter((e) => e.student)
      .map((e) => ({
        _id: e.student._id,
        studentId: e.student.studentId,
        name: e.student.name,
        phone: e.student.phone,
        zip: e.student.zip,
        enrolledAt: e.createdAt,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    res.json({ course: toDto(course), students });
  }),
);

// DELETE /api/courses/:courseId -> delete a course and its enrollments
router.delete(
  '/:courseId',
  asyncHandler(async (req, res) => {
    const course = await Course.findOneAndDelete({ courseId: clean(req.params.courseId).toUpperCase() });
    if (!course) throw new HttpError(404, 'Course not found or already deleted');

    const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
    res.json({
      message: 'Course deleted successfully',
      course: toDto(course),
      enrollmentsRemoved: deletedCount,
    });
  }),
);

export default router;
