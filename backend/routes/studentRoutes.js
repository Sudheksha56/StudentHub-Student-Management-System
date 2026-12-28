import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
} from '../controllers/studentController.js';
import {
  validateFilterQuery,
  validateStudentBody,
  validateStudentId,
} from '../middleware/validateStudent.js';

const router = Router();

// GET /api/students — list all students (supports search, department, year, status filters)
router.get('/', validateFilterQuery, getAllStudents);

// GET /api/students/:id — fetch one student by ID
router.get('/:id', validateStudentId, getStudentById);

// POST /api/students — create a new student
router.post('/', validateStudentBody, createStudent);

// PUT /api/students/:id — update an existing student
router.put('/:id', validateStudentId, validateStudentBody, updateStudent);

// DELETE /api/students/:id — delete a student by ID
router.delete('/:id', validateStudentId, deleteStudent);

export default router;
