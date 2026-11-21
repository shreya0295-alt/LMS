import express from 'express';
import authMiddleware from "../middleware/authMiddleware.js";
import {allowRoles} from "../middleware/roleMiddleware.js";
import {
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse
} from '../controllers/courseController.js';
// import validateId from "../middleware/validateId.js";

const router = express.Router();

router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.post('/', createCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);
router.post("/", authMiddleware, allowRoles, createCourse);
router.put("/:id", authMiddleware, allowRoles, updateCourse);
router.delete("/:id", authMiddleware, allowRoles, deleteCourse);

export default router;

