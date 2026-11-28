import { Router } from 'express';
import Student from '../models/Student.js';
import Enrollment from '../models/Enrollment.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clean = (value) => (typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim());

const toDto = (s) => ({
  _id: s._id,
  studentId: s.studentId,
  name: s.name,
  phone: s.phone,
  zip: s.zip,
});

// GET /api/students?search=term  -> list students (optionally filtered by name or ID)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = clean(req.query.search);
    const filter = {};
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: pattern }, { studentId: search }];
    }
    const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).lean();
    res.json(students.map(toDto));
  }),
);

// GET /api/students/:studentId -> one student
router.get(
  '/:studentId',
  asyncHandler(async (req, res) => {
    const student = await Student.findOne({ studentId: req.params.studentId }).lean();
    if (!student) throw new HttpError(404, 'Student not found');
    res.json(toDto(student));
  }),
);

// POST /api/students -> create a student
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const data = {
      name: clean(body.name),
      studentId: clean(body.studentId),
      phone: clean(body.phone),
      zip: clean(body.zip),
    };

    const missing = Object.entries({ Name: data.name, 'Student ID': data.studentId, Phone: data.phone, 'ZIP code': data.zip })
      .filter(([, value]) => !value)
      .map(([label]) => label);
    if (missing.length) {
      throw new HttpError(400, `Required field(s) missing: ${missing.join(', ')}`);
    }

    if (await Student.exists({ studentId: data.studentId })) {
      throw new HttpError(409, `A student with ID ${data.studentId} already exists`);
    }

    const student = await Student.create(data);
    res.status(201).json({ message: 'Student added successfully', student: toDto(student) });
  }),
);

// DELETE /api/students/:studentId -> delete a student and their enrollments
router.delete(
  '/:studentId',
  asyncHandler(async (req, res) => {
    const student = await Student.findOneAndDelete({ studentId: req.params.studentId });
    if (!student) throw new HttpError(404, 'Student not found or already deleted');

    const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
    res.json({
      message: 'Student deleted successfully',
      student: toDto(student),
      enrollmentsRemoved: deletedCount,
    });
  }),
);

export default router;
