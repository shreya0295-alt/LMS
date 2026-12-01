import express from 'express';
import authMiddleware from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
} from '../controllers/studentController.js';

const router = express.Router();

router.get('/', authMiddleware, allowRoles, getAllStudents);
router.get('/:id', authMiddleware, getStudentById);

// Only Faculty can create, update and delete students
router.post('/', authMiddleware, allowRoles, createStudent);
router.put('/:id', authMiddleware, allowRoles, updateStudent);
router.delete('/:id', authMiddleware, allowRoles, deleteStudent);

export default router;
