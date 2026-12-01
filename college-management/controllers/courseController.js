import mongoose from "mongoose";
import Course from "../models/Course.js";
import Student from "../models/Student.js";

// 1. Get all courses
export const getAllCourses = async (req, res) => {
    try {
        let query = {};
        if (req.user.role === "student") {
            const student = await Student.findById(req.user.id);
            if (!student) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }
            query = {
                department: student.department,
                semester: student.semester
            };
        }
        const courses = await Course.find(query);

        return res.status(200).json({
            message: "Courses fetched successfully",
            count: courses.length,
            courses
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching courses",
            error: error.message
        });
    }
};

// 2. Get course by ID
export const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (req.user.role === "student") {
            const student = await Student.findById(req.user.id);
            if (!student) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }
            const sameDepartment = String(course.department).toLowerCase() === String(student.department).toLowerCase();
            if (!sameDepartment || Number(course.semester) !== Number(student.semester)) {
                return res.status(403).json({
                    message: "You are not allowed to view this course"
                });
            }
        }

        return res.status(200).json({
            message: "Course fetched successfully",
            course
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching course",
            error: error.message
        });
    }
};

// 3. Create course
export const createCourse = async (req, res) => {
    try {
        const {
            courseName,
            courseCode,
            description,
            department,
            semester
        } = req.body;

        if (
            typeof courseName !== "string" ||
            courseName.trim().length < 3 ||
            courseName.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Course name must contain 3 to 100 characters"
            });
        }

        if (
            typeof courseCode !== "string" ||
            !/^[a-zA-Z0-9-]+$/.test(courseCode.trim())
        ) {
            return res.status(400).json({
                message: "Course code can contain only letters, numbers and hyphens"
            });
        }

        if (
            typeof description !== "string" ||
            description.trim().length < 10 ||
            description.trim().length > 500
        ) {
            return res.status(400).json({
                message: "Description must contain 10 to 500 characters"
            });
        }

        if (
            typeof department !== "string" ||
            !department.trim()
        ) {
            return res.status(400).json({
                message: "Department is required"
            });
        }

        const courseSemester = Number(semester);

        if (
            semester === undefined ||
            semester === null ||
            semester === "" ||
            !Number.isInteger(courseSemester) ||
            courseSemester < 1 ||
            courseSemester > 8
        ) {
            return res.status(400).json({
                message: "Semester must be between 1 and 8"
            });
        }

        const normalizedCode = courseCode.trim().toUpperCase();

        const existingCourse = await Course.findOne({
            courseCode: normalizedCode
        });

        if (existingCourse) {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        const course = await Course.create({
            courseName: courseName.trim(),
            courseCode: normalizedCode,
            description: description.trim(),
            department: department.trim(),
            semester: courseSemester
        });

        return res.status(201).json({
            message: "Course created successfully",
            course
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error creating course",
            error: error.message
        });
    }
};

// 4. Update course
export const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            courseName,
            courseCode,
            description,
            department,
            semester
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const updates = {};

        if (courseName !== undefined) {
            if (
                typeof courseName !== "string" ||
                courseName.trim().length < 3 ||
                courseName.trim().length > 100
            ) {
                return res.status(400).json({
                    message: "Course name must contain 3 to 100 characters"
                });
            }

            updates.courseName = courseName.trim();
        }

        if (courseCode !== undefined) {
            if (
                typeof courseCode !== "string" ||
                !/^[a-zA-Z0-9-]+$/.test(courseCode.trim())
            ) {
                return res.status(400).json({
                    message: "Invalid course code"
                });
            }

            updates.courseCode = courseCode.trim().toUpperCase();
        }

        if (description !== undefined) {
            if (
                typeof description !== "string" ||
                description.trim().length < 10 ||
                description.trim().length > 500
            ) {
                return res.status(400).json({
                    message: "Description must contain 10 to 500 characters"
                });
            }

            updates.description = description.trim();
        }

        if (department !== undefined) {
            if (
                typeof department !== "string" ||
                !department.trim()
            ) {
                return res.status(400).json({
                    message: "Department cannot be empty"
                });
            }

            updates.department = department.trim();
        }

        if (semester !== undefined) {
            const courseSemester = Number(semester);

            if (
                semester === "" ||
                !Number.isInteger(courseSemester) ||
                courseSemester < 1 ||
                courseSemester > 8
            ) {
                return res.status(400).json({
                    message: "Semester must be between 1 and 8"
                });
            }

            updates.semester = courseSemester;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update"
            });
        }

        if (updates.courseCode) {
            const existingCourse = await Course.findOne({
                courseCode: updates.courseCode,
                _id: { $ne: id }
            });

            if (existingCourse) {
                return res.status(409).json({
                    message: "Course code already exists"
                });
            }
        }

        const course = await Course.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course updated successfully",
            course
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error updating course",
            error: error.message
        });
    }
};

// 5. Delete course
export const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findByIdAndDelete(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error deleting course",
            error: error.message
        });
    }
};


































































// import mongoose from "mongoose";
// import Course from "../models/Course.js";

// import {
//     isValidId,
//     isValidCourseName,
//     isRequired
// } from "../utils/validation.js";

// // 1. Get all courses
// export const getAllCourses = async (req, res) => {
//     try {
//         const courses = await Course.find();

//         return res.status(200).json({
//             message: "Courses fetched successfully",
//             count: courses.length,
//             courses
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching courses",
//             error: error.message
//         });
//     }
// };

// // 2. Get course by ID
// export const getCourseById = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!isValidId(id)) {
//             return res.status(400).json({
//                 message: "Invalid course ID"
//             });
//         }

//         const course = await Course.findById(id);

//         if (!course) {
//             return res.status(404).json({
//                 message: "Course not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Course fetched successfully",
//             course
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching course",
//             error: error.message
//         });
//     }
// };

// // 3. Create course
// export const createCourse = async (req, res) => {
//     try {
//         const { courseName, courseCode, description } = req.body;

//         if (
//             !isValidCourseName(courseName) ||
//             !isRequired(courseCode)
//         ) {
//             return res.status(400).json({
//                 message: "Valid course name and course code are required"
//             });
//         }

//         const normalizedCode = courseCode.trim().toUpperCase();

//         const existingCourse = await Course.findOne({
//             courseCode: normalizedCode
//         });

//         if (existingCourse) {
//             return res.status(409).json({
//                 message: "Course code already exists"
//             });
//         }

//         // Description is optional, but if provided, it must be a string
//         if (
//             description !== undefined &&
//             typeof description !== "string"
//         ) {
//             return res.status(400).json({
//                 message: "Description must be a string"
//             });
//         }

//         const course = await Course.create({
//             courseName: courseName.trim(),
//             courseCode: normalizedCode,
//             description: description?.trim() || ""
//         });

//         return res.status(201).json({
//             message: "Course created successfully",
//             course
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "Course code already exists"
//             });
//         }

//         if (error.name === "ValidationError") {
//             return res.status(400).json({
//                 message: error.message
//             });
//         }

//         return res.status(500).json({
//             message: "Error creating course",
//             error: error.message
//         });
//     }
// };

// // 4. Update course
// export const updateCourse = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { courseName, courseCode, description } = req.body;

//         if (!isValidId(id)) {
//             return res.status(400).json({
//                 message: "Invalid course ID"
//             });
//         }

//         if (
//             courseName === undefined &&
//             courseCode === undefined &&
//             description === undefined
//         ) {
//             return res.status(400).json({
//                 message: "Provide at least one field to update"
//             });
//         }

//         const updates = {};

//         if (courseName !== undefined) {
//             if (!isValidCourseName(courseName)) {
//                 return res.status(400).json({
//                     message: "Course name must contain at least 2 characters"
//                 });
//             }

//             updates.courseName = courseName.trim();
//         }

//         if (courseCode !== undefined) {
//             if (!isRequired(courseCode)) {
//                 return res.status(400).json({
//                     message: "Course code is required"
//                 });
//             }

//             updates.courseCode = courseCode.trim().toUpperCase();
//         }

//         if (description !== undefined) {
//             if (typeof description !== "string") {
//                 return res.status(400).json({
//                     message: "Description must be a string"
//                 });
//             }

//             updates.description = description.trim();
//         }

//         if (updates.courseCode) {
//             const existingCourse = await Course.findOne({
//                 courseCode: updates.courseCode,
//                 _id: { $ne: id }
//             });

//             if (existingCourse) {
//                 return res.status(409).json({
//                     message: "Course code already exists"
//                 });
//             }
//         }

//         const course = await Course.findByIdAndUpdate(
//             id,
//             { $set: updates },
//             { new: true, runValidators: true }
//         );

//         if (!course) {
//             return res.status(404).json({
//                 message: "Course not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Course updated successfully",
//             course
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "Course code already exists"
//             });
//         }

//         if (error.name === "ValidationError") {
//             return res.status(400).json({
//                 message: error.message
//             });
//         }

//         return res.status(500).json({
//             message: "Error updating course",
//             error: error.message
//         });
//     }
// };

// // 5. Delete course
// export const deleteCourse = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!isValidId(id)) {
//             return res.status(400).json({
//                 message: "Invalid course ID"
//             });
//         }

//         const course = await Course.findByIdAndDelete(id);

//         if (!course) {
//             return res.status(404).json({
//                 message: "Course not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Course deleted successfully"
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error deleting course",
//             error: error.message
//         });
//     }
// };










// // export const getAllCourses = async(req, res) => {
// //     try{
// //         res.send('Get all courses');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };

// // export const getCourseById = async(req, res) => {
// //     try{
// //         res.send('Get course by ID');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };

// // export const createCourse = async(req, res) => {
// //     try{
// //         res.send('Create a new course');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };

// // export const updateCourse = async(req, res) => {
// //     try{
// //         res.send('Update course details');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };

// // export const deleteCourse = (req, res) => {
// //     try{
// //         res.send('Delete course');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };
