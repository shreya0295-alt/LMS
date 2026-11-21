import express from 'express';
import authMiddleware from "../middleware/authMiddleware.js";

import {
    registerFaculty,
    loginUser,
    getCurrentUser,
    updateCurrentUser
} from '../controllers/authController.js';

const router = express.Router();

router.post('/register', registerFaculty);
router.post('/login', loginUser);

router.get('/me', authMiddleware, getCurrentUser);
router.put('/me', authMiddleware, updateCurrentUser);

export default router;





































// import express from 'express';
// import {
//     registerStudent,
//     loginUser,
//     getCurrentUser,
//     updateCurrentUser
// } from '../controllers/authController.js';

// const router = express.Router();

// router.post('/auth/register', registerStudent);
// router.post('/auth/login', loginUser);
// router.get('/auth/me', getCurrentUser);
// router.put('/auth/me', updateCurrentUser);



// router.get('/students');
// router.get('/students/:id');
// router.post('/students');
// router.put('/students/:id');
// router.delete('/students/:id');

// router.get('/courses');
// router.get('/course/:id');
// router.post('/courses');
// router.put('/courses/:id');
// router.delete('/courses/:id');

// router.get('/faculty');
// router.get('/faculty/:id');
// router.post('/faculty');
// router.put('/faculty/:id');
// router.delete('/faculty/:id');

// router.post('/auth/register');
// router.post('/auth/login');
// router.get('/auth/me');
// router.put('/auth/me');

// export default router;


// import authMiddleware from "../middleware/authMiddleware.js";

// import express from 'express';

// import {
//     registerFaculty,
//     loginUser,
//     getCurrentUser,
//     updateCurrentUser
// } from '../controllers/authController.js';

// const router = express.Router();
// router.get("/me", authMiddleware, getCurrentUser);
// router.put("/me", authMiddleware, updateCurrentUser);
// router.post('/register', registerFaculty);
// router.post('/login', loginUser);
// router.get('/me', getCurrentUser);
// router.put('/me', updateCurrentUser);

// export default router;

