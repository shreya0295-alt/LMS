import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Faculty from "../models/Faculty.js";

// 1. Get all faculty
export const getAllFaculty = async (req, res) => {
    try {
        const faculty = await Faculty.find().select("-password");

        return res.status(200).json({
            message: "Faculty fetched successfully",
            count: faculty.length,
            faculty
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching faculty",
            error: error.message
        });
    }
};

// 2. Get faculty by ID
export const getFacultyById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid faculty ID"
            });
        }

        const faculty = await Faculty.findById(id).select("-password");

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }

        return res.status(200).json({
            message: "Faculty fetched successfully",
            faculty
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching faculty",
            error: error.message
        });
    }
};

// 3. Create faculty
export const createFaculty = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            employeeId,
            specialization,
            department,
            experience
        } = req.body;

        // Check required fields
        if (
            !name?.trim() ||
            !email?.trim() ||
            !password ||
            !employeeId?.trim() ||
            !specialization?.trim() ||
            !department?.trim() ||
            experience === undefined ||
            experience === null ||
            experience === ""
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Validate name
        if (name.trim().length < 3 || name.trim().length > 50) {
            return res.status(400).json({
                message: "Name must contain 3 to 50 characters"
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                message: "Please enter a valid email"
            });
        }

        // Validate password
        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        // Validate specialization
        if (specialization.trim().length < 2) {
            return res.status(400).json({
                message: "Specialization must contain at least 2 characters"
            });
        }

        // Validate experience
        const facultyExperience = Number(experience);

        if (
            !Number.isFinite(facultyExperience) ||
            facultyExperience < 0 ||
            facultyExperience > 50
        ) {
            return res.status(400).json({
                message: "Experience must be between 0 and 50 years"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedEmployeeId = employeeId.trim();

        // Check duplicate email or employee ID
        const existingFaculty = await Faculty.findOne({
            $or: [
                { email: normalizedEmail },
                { employeeId: normalizedEmployeeId }
            ]
        });

        if (existingFaculty) {
            return res.status(409).json({
                message: "Email or Employee ID already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save faculty
        const faculty = await Faculty.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            employeeId: normalizedEmployeeId,
            specialization: specialization.trim(),
            department: department.trim(),
            experience: facultyExperience,
            role: "faculty"
        });

        return res.status(201).json({
            message: "Faculty created successfully",
            faculty: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                employeeId: faculty.employeeId,
                specialization: faculty.specialization,
                department: faculty.department,
                experience: faculty.experience,
                role: faculty.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or Employee ID already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error creating faculty",
            error: error.message
        });
    }
};

// 4. Update faculty
export const updateFaculty = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            email,
            employeeId,
            specialization,
            department,
            experience
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid faculty ID"
            });
        }

        const updates = {};

        // Update name
        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                name.trim().length < 3 ||
                name.trim().length > 50
            ) {
                return res.status(400).json({
                    message: "Name must contain 3 to 50 characters"
                });
            }

            updates.name = name.trim();
        }

        // Update email
        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                return res.status(400).json({
                    message: "Please enter a valid email"
                });
            }

            updates.email = email.trim().toLowerCase();
        }

        // Update employee ID
        if (employeeId !== undefined) {
            if (
                typeof employeeId !== "string" ||
                !employeeId.trim()
            ) {
                return res.status(400).json({
                    message: "Employee ID cannot be empty"
                });
            }

            updates.employeeId = employeeId.trim();
        }

        // Update specialization
        if (specialization !== undefined) {
            if (
                typeof specialization !== "string" ||
                specialization.trim().length < 2
            ) {
                return res.status(400).json({
                    message: "Specialization must contain at least 2 characters"
                });
            }

            updates.specialization = specialization.trim();
        }

        // Update department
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

        // Update experience
        if (experience !== undefined) {
            const facultyExperience = Number(experience);

            if (
                experience === "" ||
                !Number.isFinite(facultyExperience) ||
                facultyExperience < 0 ||
                facultyExperience > 50
            ) {
                return res.status(400).json({
                    message: "Experience must be between 0 and 50 years"
                });
            }

            updates.experience = facultyExperience;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one valid field to update"
            });
        }

        // Check whether faculty exists
        const existingFaculty = await Faculty.findById(id);

        if (!existingFaculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }

        // Check duplicate email or employee ID
        if (updates.email || updates.employeeId) {
            const duplicate = await Faculty.findOne({
                _id: { $ne: id },
                $or: [
                    ...(updates.email ? [{ email: updates.email }] : []),
                    ...(updates.employeeId
                        ? [{ employeeId: updates.employeeId }]
                        : [])
                ]
            });

            if (duplicate) {
                return res.status(409).json({
                    message: "Email or Employee ID already exists"
                });
            }
        }

        const faculty = await Faculty.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        return res.status(200).json({
            message: "Faculty updated successfully",
            faculty
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or Employee ID already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error updating faculty",
            error: error.message
        });
    }
};

// 5. Delete faculty
export const deleteFaculty = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid faculty ID"
            });
        }

        const faculty = await Faculty.findByIdAndDelete(id);

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }

        return res.status(200).json({
            message: "Faculty deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error deleting faculty",
            error: error.message
        });
    }
};




































// import bcrypt from "bcryptjs";
// import mongoose from "mongoose";
// import Faculty from "../models/Faculty.js";

// // Name validation
// const isValidName = (name) => {
//     return (
//         typeof name === "string" &&
//         name.trim().length >= 2
//     );
// };

// // Email validation
// const isValidEmail = (email) => {
//     return (
//         typeof email === "string" &&
//         /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
//     );
// };

// // Department validation
// const isValidDepartment = (department) => {
//     return (
//         typeof department === "string" &&
//         department.trim().length >= 2
//     );
// };

// // 1. Get all faculty
// export const getAllFaculty = async (req, res) => {
//     try {
//         const faculty = await Faculty.find();

//         return res.status(200).json({
//             message: "Faculty fetched successfully",
//             count: faculty.length,
//             faculty
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching faculty",
//             error: error.message
//         });
//     }
// };

// // 2. Get faculty by ID
// export const getFacultyById = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!mongoose.isValidObjectId(id)) {
//             return res.status(400).json({
//                 message: "Invalid faculty ID"
//             });
//         }

//         const faculty = await Faculty.findById(id);

//         if (!faculty) {
//             return res.status(404).json({
//                 message: "Faculty not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Faculty fetched successfully",
//             faculty
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching faculty by ID",
//             error: error.message
//         });
//     }
// };

// //Create faculty

// export const createFaculty = async (req, res) => {
//     try {
//         const {
//             name,
//             email,
//             employeeId,
//             specialization,
//             department,
//             experience,
//             password
//         } = req.body;

//         if (
//             !isValidName(name) ||
//             !isValidEmail(email) ||
//             !isValidDepartment(department) ||
//             !employeeId ||
//             !specialization ||
//             experience === undefined ||
//             !password
//         ) {
//             return res.status(400).json({
//                 message: "All fields are required"
//             });
//         }

//         if (password.length < 6) {
//             return res.status(400).json({
//                 message: "Password must contain at least 6 characters"
//             });
//         }

//         const normalizedEmail = email.trim().toLowerCase();

//         const existingFaculty = await Faculty.findOne({
//             $or: [
//                 { email: normalizedEmail },
//                 { employeeId: employeeId.trim() }
//             ]
//         });

//         if (existingFaculty) {
//             return res.status(409).json({
//                 message: "Email or Employee ID already exists"
//             });
//         }

//         const hashedPassword = await bcrypt.hash(password, 10);

//         const faculty = await Faculty.create({
//             name: name.trim(),
//             email: normalizedEmail,
//             employeeId: employeeId.trim(),
//             specialization: specialization.trim(),
//             department: department.trim(),
//             experience,
//             password: hashedPassword,
//             role: "faculty"
//         });

//         return res.status(201).json({
//             message: "Faculty created successfully",
//             faculty: {
//                 id: faculty._id,
//                 name: faculty.name,
//                 email: faculty.email,
//                 employeeId: faculty.employeeId,
//                 role: faculty.role
//             }
//         });

//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "Email or Employee ID already exists"
//             });
//         }

//         return res.status(500).json({
//             message: "Error creating faculty",
//             error: error.message
//         });
//     }
// };

// // export const createFaculty = async (req, res) => {
// //     try {
// //         const { name, email, department } = req.body;

// //         // Check required fields
// //         if (
// //             !isValidName(name) ||
// //             !isValidEmail(email) ||
// //             !isValidDepartment(department)
// //         ) {
// //             return res.status(400).json({
// //                 message:
// //                     "Valid name, email and department are required"
// //             });
// //         }

// //         const normalizedEmail = email.trim().toLowerCase();

// //         // Check if email already exists
// //         const existingFaculty = await Faculty.findOne({
// //             email: normalizedEmail
// //         });

// //         if (existingFaculty) {
// //             return res.status(409).json({
// //                 message: "Faculty email already exists"
// //             });
// //         }

// //         const faculty = await Faculty.create({
// //             name: name.trim(),
// //             email: normalizedEmail,
// //             department: department.trim()
// //         });

// //         return res.status(201).json({
// //             message: "Faculty created successfully",
// //             faculty
// //         });
// //     } catch (error) {
// //         if (error.code === 11000) {
// //             return res.status(409).json({
// //                 message: "Faculty email already exists"
// //             });
// //         }

// //         if (error.name === "ValidationError") {
// //             return res.status(400).json({
// //                 message: error.message
// //             });
// //         }

// //         return res.status(500).json({
// //             message: "Error creating faculty",
// //             error: error.message
// //         });
// //     }
// // };

// // 4. Update faculty

// export const updateFaculty = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { name, email, department } = req.body;

//         // Validate ID
//         if (!mongoose.isValidObjectId(id)) {
//             return res.status(400).json({
//                 message: "Invalid faculty ID"
//             });
//         }

//         // At least one field is required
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

//         // Validate name if provided
//         if (name !== undefined) {
//             if (!isValidName(name)) {
//                 return res.status(400).json({
//                     message: "Name must contain at least 2 characters"
//                 });
//             }

//             updates.name = name.trim();
//         }

//         // Validate email if provided
//         if (email !== undefined) {
//             if (!isValidEmail(email)) {
//                 return res.status(400).json({
//                     message: "Please enter a valid email"
//                 });
//             }

//             updates.email = email.trim().toLowerCase();
//         }

//         // Validate department if provided
//         if (department !== undefined) {
//             if (!isValidDepartment(department)) {
//                 return res.status(400).json({
//                     message: "Department must contain at least 2 characters"
//                 });
//             }

//             updates.department = department.trim();
//         }

//         // Check if updated email belongs to another faculty
//         if (updates.email) {
//             const existingFaculty = await Faculty.findOne({
//                 email: updates.email,
//                 _id: { $ne: id }
//             });

//             if (existingFaculty) {
//                 return res.status(409).json({
//                     message: "Faculty email already exists"
//                 });
//             }
//         }

//         const faculty = await Faculty.findByIdAndUpdate(
//             id,
//             { $set: updates },
//             { new: true, runValidators: true }
//         );

//         if (!faculty) {
//             return res.status(404).json({
//                 message: "Faculty not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Faculty updated successfully",
//             faculty
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 message: "Faculty email already exists"
//             });
//         }

//         if (error.name === "ValidationError") {
//             return res.status(400).json({
//                 message: error.message
//             });
//         }

//         return res.status(500).json({
//             message: "Error updating faculty",
//             error: error.message
//         });
//     }
// };

// // 5. Delete faculty
// export const deleteFaculty = async (req, res) => {
//     try {
//         const { id } = req.params;

//         if (!mongoose.isValidObjectId(id)) {
//             return res.status(400).json({
//                 message: "Invalid faculty ID"
//             });
//         }

//         const faculty = await Faculty.findByIdAndDelete(id);

//         if (!faculty) {
//             return res.status(404).json({
//                 message: "Faculty not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Faculty deleted successfully"
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error deleting faculty",
//             error: error.message
//         });
//     }
// };
































// // import mongoose from "mongoose";
// // import Faculty from "../models/Faculty.js";

// // const isValidName = (name) => {
// //     return typeof name === "string" && name.trim().length >= 2;
// // };

// // const isValidEmail = (email) => {
// //     return typeof email === "string" &&
// //         /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
// // };

// // const isValidDepartment = (department) => {
// //     return typeof department === "string" &&
// //         department.trim().length >= 2;
// // };

// // export const getAllfaculty = async (req, res) => {
// //     try {
// //         const faculty = await Faculty.find();

// //         return res.status(200).json({
// //             message: "Faculty fetched successfully",
// //             count: faculty.length,
// //             faculty
// //         });
// //     } catch (error) {
// //         return res.status(500).json({
// //             message: "Error fetching faculty",
// //             error: error.message
// //         });
// //     }
// // };

// // export const getFacultyId = async (req, res) => {
// //     try {
// //         const { id } = req.params;

       
// //         if (!mongoose.isValidObjectId(id)) {
// //             return res.status(400).json({
// //                 message: "Invalid faculty ID"
// //             });
// //         }

// //         const faculty = await Faculty.findById(id);

    
// //         if (!faculty) {
// //             return res.status(404).json({
// //                 message: "Faculty not found"
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Faculty fetched successfully",
// //             faculty
// //         });
// //     } catch (error) {
// //         return res.status(500).json({
// //             message: "Error fetching faculty by ID",
// //             error: error.message
// //         });
// //     }
// // };

// // export const createFaculty = async (req, res) => {
// //     try {
// //         const { name, email, department } = req.body;

// //         if (
// //             typeof name !== "string" ||
// //             typeof email !== "string" ||
// //             typeof department !== "string" ||
// //             !name.trim() ||
// //             !email.trim() ||
// //             !department.trim()
// //         ) {
// //             return res.status(400).json({
// //                 message: "Name, email and department are required"
// //             });
// //         }

// //         if (!isValidName(name)) {
// //             return res.status(400).json({
// //                 message: "Name must contain at least 2 characters"
// //             });
// //         }
// //         if (!isValidEmail(email)) {
// //             return res.status(400).json({
// //                 message: "Please enter a valid email"
// //             });
// //         }

// //         if (!isValidDepartment(department)) {
// //             return res.status(400).json({
// //                 message: "Department must contain at least 2 characters"
// //             });
// //         }

// //         const normalizedEmail = email.trim().toLowerCase();

// //         const existingFaculty = await Faculty.findOne({
// //             email: normalizedEmail
// //         });

// //         if (existingFaculty) {
// //             return res.status(409).json({
// //                 message: "Faculty email already exists"
// //             });
// //         }

// //         const faculty = await Faculty.create({
// //             name: name.trim(),
// //             email: normalizedEmail,
// //             department: department.trim()
// //         });

// //         return res.status(201).json({
// //             message: "Faculty created successfully",
// //             faculty
// //         });
// //     } catch (error) {
// //         if (error.code === 11000) {
// //             return res.status(409).json({
// //                 message: "Faculty email already exists"
// //             });
// //         }

// //         if (error.name === "ValidationError") {
// //             return res.status(400).json({
// //                 message: error.message
// //             });
// //         }

// //         return res.status(500).json({
// //             message: "Error creating faculty",
// //             error: error.message
// //         });
// //     }
// // };

// // export const updatefaculty = async (req, res) => {
// //     try {
// //         const { id } = req.params;
// //         const { name, email, department } = req.body;

// //         if (!mongoose.isValidObjectId(id)) {
// //             return res.status(400).json({
// //                 message: "Invalid faculty ID"
// //             });
// //         }
// //         if (
// //             name === undefined &&
// //             email === undefined &&
// //             department === undefined
// //         ) {
// //             return res.status(400).json({
// //                 message: "Provide at least one field to update"
// //             });
// //         }

// //         const updates = {};
// //         if (name !== undefined) {
// //             if (!isValidName(name)) {
// //                 return res.status(400).json({
// //                     message: "Name must contain at least 2 characters"
// //                 });
// //             }

// //             updates.name = name.trim();
// //         }
// //         if (email !== undefined) {
// //             if (!isValidEmail(email)) {
// //                 return res.status(400).json({
// //                     message: "Please enter a valid email"
// //                 });
// //             }

// //             updates.email = email.trim().toLowerCase();
// //         }

// //         if (department !== undefined) {
// //             if (!isValidDepartment(department)) {
// //                 return res.status(400).json({
// //                     message: "Department must contain at least 2 characters"
// //                 });
// //             }

// //             updates.department = department.trim();
// //         }
// //         if (updates.email) {
// //             const existingFaculty = await Faculty.findOne({
// //                 email: updates.email,
// //                 _id: { $ne: id }
// //             });

// //             if (existingFaculty) {
// //                 return res.status(409).json({
// //                     message: "Faculty email already exists"
// //                 });
// //             }
// //         }
// //         const faculty = await Faculty.findByIdAndUpdate(
// //             id,
// //             { $set: updates },
// //             { new: true, runValidators: true }
// //         );

// //         if (!faculty) {
// //             return res.status(404).json({
// //                 message: "Faculty not found"
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Faculty updated successfully",
// //             faculty
// //         });
// //     } catch (error) {
// //         if (error.code === 11000) {
// //             return res.status(409).json({
// //                 message: "Faculty email already exists"
// //             });
// //         }

// //         if (error.name === "ValidationError") {
// //             return res.status(400).json({
// //                 message: error.message
// //             });
// //         }

// //         return res.status(500).json({
// //             message: "Error updating faculty",
// //             error: error.message
// //         });
// //     }
// // };
// // export const deletefaculty = async (req, res) => {
// //     try {
// //         const { id } = req.params;
// //         if (!mongoose.isValidObjectId(id)) {
// //             return res.status(400).json({
// //                 message: "Invalid faculty ID"
// //             });
// //         }

// //         const faculty = await Faculty.findByIdAndDelete(id);
// //         if (!faculty) {
// //             return res.status(404).json({
// //                 message: "Faculty not found"
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Faculty deleted successfully"
// //         });
// //     } catch (error) {
// //         return res.status(500).json({
// //             message: "Error deleting faculty",
// //             error: error.message
// //         });
// //     }
// // };




























// // // export const getAllFaculty = async (req, res) => {
// // //     try {
// // //         res.send('Get all faculty');
// // //     }catch (error) {
// // //         res.status(500).send(error.message);
// // //     }
// // // };

// // // export const getFacultyById = async (req, res) => {
// // //     try {
// // //         res.send('Get faculty by ID');
// // //     }catch (error) {
// // //         res.status(500).send(error.message);
// // //     }
// // // };

// // // export const createFaculty = async (req, res) => {
// // //     try {
// // //         res.send('Create a new faculty');
// // //     }catch(error) {
// // //         res.status(500).send(error.message);
// // //     }
// // // };

// // // export const updateFaculty = async (req, res) => {
// // //     try {
// // //         res.send('Update faculty details');
// // //     }catch (error){
// // //         res.status(500).send(error.message);
// // //     }
// // // };

// // // export const deleteFaculty = async (req, res) => {
// // //     try {
// // //         res.send('Delete faculty');
// // //     }catch (error){
// // //         res.status(500).send(error.message);
// // //     }
// // // };

