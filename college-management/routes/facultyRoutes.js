
import express from 'express';
import authMiddleware from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";

import {
    getAllFaculty,
    getFacultyById,
    createFaculty,
    updateFaculty,
    deleteFaculty
} from '../controllers/facultyController.js';

const router = express.Router();
router.get('/', authMiddleware, allowRoles, getAllFaculty);
router.get('/:id', authMiddleware, allowRoles, getFacultyById);

// Only Faculty/Admin can create, update and delete faculty
router.post('/', authMiddleware, allowRoles, createFaculty);
router.put('/:id', authMiddleware, allowRoles, updateFaculty);
router.delete('/:id', authMiddleware, allowRoles, deleteFaculty);

export default router;
