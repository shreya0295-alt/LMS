
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Student from "../models/Student.js";

//Get all students
export const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find();

        return res.status(200).json({
            message: "Students fetched successfully",
            count: students.length,
            students
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching students",
            error: error.message
        });
    }
};

//Get student by ID
export const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        const isStaff = ["faculty", "admin"].includes(req.user.role);
        const isOwnStudent = req.user.role === "student" && String(req.user.id) === id;
        if (!isStaff && !isOwnStudent) {
            return res.status(403).json({
                message: "You are not allowed to view this student"
            });
        }

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        return res.status(200).json({
            message: "Student fetched successfully",
            student
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching student",
            error: error.message
        });
    }
};

//Create student
export const createStudent = async (req, res) => {
    try {
        const {
            name,
            email,
            dob,
            phone,
            gender,
            address,
            enrollmentNumber,
            department,
            semester,
            admissionDate,
            password
        } = req.body;

        const requiredFields = [
            name,
            email,
            dob,
            phone,
            gender,
            address,
            enrollmentNumber,
            department,
            semester,
            admissionDate
        ];

        if (requiredFields.some(field =>
            field === undefined ||
            field === null ||
            (typeof field === "string" && field.trim() === "")
        )) {
            return res.status(400).json({
                message: "All required student fields must be provided"
            });
        }

        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedEnrollment = enrollmentNumber.trim();

        const existingStudent = await Student.findOne({
            $or: [
                { email: normalizedEmail },
                { enrollmentNumber: normalizedEnrollment }
            ]
        });

        if (existingStudent) {
            return res.status(409).json({
                message: "Email or enrollment number already exists"
            });
        }

        const student = await Student.create({
            name: name.trim(),
            email: normalizedEmail,
            dob,
            phone: phone.trim(),
            gender,
            address: address.trim(),
            enrollmentNumber: normalizedEnrollment,
            department: department.trim(),
            semester,
            admissionDate,
            status: "Active",
            password: await bcrypt.hash(password, 10),
            role: "student"
        });

        return res.status(201).json({
            message: "Student created successfully",
            student
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or enrollment number already exists"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error creating student",
            error: error.message
        });
    }
};

// 4. Update student
export const updateStudent = async (req, res) => {
    try {
        console.log("Update Body:", req.body);
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const allowedFields = [
            "name",
            "email",
            "dob",
            "phone",
            "gender",
            "address",
            "enrollmentNumber",
            "department",
            "semester",
            "admissionDate",
            "status"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (req.body.password !== undefined && req.body.password !== "") {
            if (typeof req.body.password !== "string" || req.body.password.length < 6) {
                return res.status(400).json({
                    message: "Password must contain at least 6 characters"
                });
            }
            updates.password = await bcrypt.hash(req.body.password, 10);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one valid field to update"
            });
        }

        if (updates.name !== undefined &&
            typeof updates.name === "string") {
            updates.name = updates.name.trim();
        }

        if (updates.email !== undefined &&
            typeof updates.email === "string") {
            updates.email = updates.email.trim().toLowerCase();
        }

        if (updates.phone !== undefined &&
            typeof updates.phone === "string") {
            updates.phone = updates.phone.trim();
        }

        if (updates.address !== undefined &&
            typeof updates.address === "string") {
            updates.address = updates.address.trim();
        }

        if (updates.enrollmentNumber !== undefined &&
            typeof updates.enrollmentNumber === "string") {
            updates.enrollmentNumber = updates.enrollmentNumber.trim();
        }

        if (updates.department !== undefined &&
            typeof updates.department === "string") {
            updates.department = updates.department.trim();
        }

        const student = await Student.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        return res.status(200).json({
            message: "Student updated successfully",
            student
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or enrollment number already exists"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error updating student",
            error: error.message
        });
    }
};

// 5. Delete student
export const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const student = await Student.findByIdAndDelete(id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        return res.status(200).json({
            message: "Student deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error deleting student",
            error: error.message
        });
    }
};







































// import Student from "../models/student.js";

// import {
//     isValidName,
//     isValidEmail,
//     isValidId,
//     isRequired
// } from "../utils/validation.js";

// // 1. Get all students
// export const getAllStudents = async (req, res) => {
//     try {
//         const students = await Student.find();

//         return res.status(200).json({
//             message: "Students fetched successfully",
//             count: students.length,
//             students
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching students",
//             error: error.message
//         });
//     }
// };

// // 2. Get student by ID
// export const getStudentById = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!isValidId(id)) {
//             return res.status(400).json({
//                 message: "Invalid student ID"
//             });
//         }

//         const student = await Student.findById(id);

//         if (!student) {
//             return res.status(404).json({
//                 message: "Student not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Student fetched successfully",
//             student
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching student",
//             error: error.message
//         });
//     }
// };

// // 3. Create student
// export const createStudent = async (req, res) => {
//     try {
//         const { name, email, department } = req.body;

//         if (
//             !isValidName(name) ||
//             !isValidEmail(email) ||
//             !isRequired(department) ||
//             department.trim().length < 2
//         ) {
//             return res.status(400).json({
//                 message: "Valid name, email and department are required"
//             });
//         }

//         const normalizedEmail = email.trim().toLowerCase();

//         const existingStudent = await Student.findOne({
//             email: normalizedEmail
//         });

//         if (existingStudent) {
//             return res.status(409).json({
//                 message: "Student email already exists"
//             });
//         }

//         const student = await Student.create({
//             name: name.trim(),
//             email: normalizedEmail,
//             department: department.trim()
//         });

//         return res.status(201).json({
//             message: "Student created successfully",
//             student
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "Student email already exists"
//             });
//         }

//         if (error.name === "ValidationError") {
//             return res.status(400).json({
//                 message: error.message
//             });
//         }

//         return res.status(500).json({
//             message: "Error creating student",
//             error: error.message
//         });
//     }
// };

// // 4. Update student
// export const updateStudent = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { name, email, department } = req.body;

//         if (!isValidId(id)) {
//             return res.status(400).json({
//                 message: "Invalid student ID"
//             });
//         }

//         if (
//             name === undefined &&
//             email === undefined &&
//             department === undefined
//         ) {
//             return res.status(400).json({
//                 message: "Provide at least one field to update"
//             });
//         }

//         const updates = {};

//         if (name !== undefined) {
//             if (!isValidName(name)) {
//                 return res.status(400).json({
//                     message: "Name must contain at least 2 characters"
//                 });
//             }

//             updates.name = name.trim();
//         }

//         if (email !== undefined) {
//             if (!isValidEmail(email)) {
//                 return res.status(400).json({
//                     message: "Please enter a valid email"
//                 });
//             }

//             updates.email = email.trim().toLowerCase();
//         }

//         if (department !== undefined) {
//             if (!isRequired(department) || department.trim().length < 2) {
//                 return res.status(400).json({
//                     message: "Department must contain at least 2 characters"
//                 });
//             }

//             updates.department = department.trim();
//         }

//         if (updates.email) {
//             const existingStudent = await Student.findOne({
//                 email: updates.email,
//                 _id: { $ne: id }
//             });

//             if (existingStudent) {
//                 return res.status(409).json({
//                     message: "Student email already exists"
//                 });
//             }
//         }

//         const student = await Student.findByIdAndUpdate(
//             id,
//             { $set: updates },
//             { new: true, runValidators: true }
//         );

//         if (!student) {
//             return res.status(404).json({
//                 message: "Student not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Student updated successfully",
//             student
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "Student email already exists"
//             });
//         }

//         if (error.name === "ValidationError") {
//             return res.status(400).json({
//                 message: error.message
//             });
//         }

//         return res.status(500).json({
//             message: "Error updating student",
//             error: error.message
//         });
//     }
// };

// // 5. Delete student
// export const deleteStudent = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!isValidId(id)) {
//             return res.status(400).json({
//                 message: "Invalid student ID"
//             });
//         }

//         const student = await Student.findByIdAndDelete(id);

//         if (!student) {
//             return res.status(404).json({
//                 message: "Student not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Student deleted successfully"
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error deleting student",
//             error: error.message
//         });
//     }
// };

































































// // export const getAllStudents = async(req, res) => {
// //     try{
// //         res.send('Get all students');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };
// // export const getStudentById = async(req, res) => {
// //     try{
// //         res.send('Get student by ID');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };
// // // export const createStudent =async (req, res) => {
// // //     try{
// // //         res.send('Create a new student');
// // //     }catch(error){
// // //         res.status(500).send(error.message);
// // //     }
// // // };
// // export const updateStudent = async(req, res) => {
// //     try{
// //         res.send('Update student details');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
// // };
// // export const deleteStudent =async (req, res) => {
// //     try{
// //         res.send('Delete student');
// //     }catch(error){
// //         res.status(500).send(error.message);
// //     }
   
// // };
