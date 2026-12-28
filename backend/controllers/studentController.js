import {
  createStudent as createStudentRecord,
  deleteStudent as deleteStudentRecord,
  findAllStudents,
  findByEmail,
  findByRegisterNumber,
  findStudentById,
  updateStudent as updateStudentRecord,
} from '../models/studentModel.js';

/**
 * GET /api/students
 * Retrieves all students with optional search and filter query parameters.
 */
export async function getAllStudents(req, res, next) {
  try {
    const { search, department, year, status } = req.query;
    const students = await findAllStudents({ search, department, year, status });

    return res.status(200).json({
      success: true,
      message: 'Students retrieved successfully',
      count: students.length,
      data: students,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/students/:id
 * Retrieves a single student by ID.
 */
export async function getStudentById(req, res, next) {
  try {
    const student = await findStudentById(req.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student retrieved successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/students
 * Creates a new student record after checking for duplicate register numbers and emails.
 */
export async function createStudent(req, res, next) {
  try {
    const studentData = req.validatedStudent;

    const existingReg = await findByRegisterNumber(studentData.registerNumber);
    if (existingReg) {
      return res.status(409).json({
        success: false,
        message: `A student with register number "${studentData.registerNumber}" already exists.`,
      });
    }

    const existingEmail = await findByEmail(studentData.email);
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: `A student with email "${studentData.email}" already exists.`,
      });
    }

    const createdStudent = await createStudentRecord(studentData);

    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: createdStudent,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/students/:id
 * Updates an existing student record and returns the updated student.
 */
export async function updateStudent(req, res, next) {
  try {
    const studentId = req.studentId;
    const studentData = req.validatedStudent;

    const existingStudent = await findStudentById(studentId);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const duplicateReg = await findByRegisterNumber(
      studentData.registerNumber,
      studentId
    );
    if (duplicateReg) {
      return res.status(409).json({
        success: false,
        message: `Register number "${studentData.registerNumber}" is already assigned to another student.`,
      });
    }

    const duplicateEmail = await findByEmail(studentData.email, studentId);
    if (duplicateEmail) {
      return res.status(409).json({
        success: false,
        message: `Email "${studentData.email}" is already assigned to another student.`,
      });
    }

    const updatedStudent = await updateStudentRecord(studentId, studentData);

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/students/:id
 * Removes a student record by ID.
 */
export async function deleteStudent(req, res, next) {
  try {
    const deleted = await deleteStudentRecord(req.studentId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: { id: req.studentId },
    });
  } catch (error) {
    return next(error);
  }
}
