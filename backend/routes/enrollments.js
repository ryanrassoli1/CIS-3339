import { Router } from 'express';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();

const clean = (value) => (typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim());

const toDto = (e) => ({
  _id: e._id,
  studentId: e.student?.studentId,
  studentName: e.student?.name,
  courseId: e.course?.courseId,
  courseName: e.course?.name,
  enrolledAt: e.createdAt,
});

// GET /api/enrollments -> list all enrollments
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const enrollments = await Enrollment.find().populate('student').populate('course').sort({ createdAt: -1 }).lean();
    res.json(enrollments.filter((e) => e.student && e.course).map(toDto));
  }),
);

// POST /api/enrollments { studentId, courseId } -> enroll a student in a course
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const studentId = clean(body.studentId);
    const courseId = clean(body.courseId).toUpperCase();

    if (!studentId || !courseId) {
      throw new HttpError(400, 'Both a student and a course must be selected');
    }

    const [student, course] = await Promise.all([
      Student.findOne({ studentId }),
      Course.findOne({ courseId }),
    ]);
    if (!student) throw new HttpError(404, `Student ${studentId} does not exist`);
    if (!course) throw new HttpError(404, `Course ${courseId} does not exist`);

    if (await Enrollment.exists({ student: student._id, course: course._id })) {
      throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}`);
    }

    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    enrollment.student = student;
    enrollment.course = course;
    res.status(201).json({
      message: `${student.name} enrolled in ${course.courseId} successfully`,
      enrollment: toDto(enrollment),
    });
  }),
);

export default router;
