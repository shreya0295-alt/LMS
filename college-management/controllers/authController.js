import Faculty from "../models/Faculty.js";
import Student from "../models/Student.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
export const registerFaculty=async(req,res)=>{
    try{
        const{
            name,
            email,
            employeeId,
            specialization,
            department,
            experience,
            password
        }=req.body;
        console.log(req.body);
        if(!name || 
           !email || 
           !employeeId|| 
           !specialization || 
           !department|| 
           experience===undefined|| !password)
            {
                return res.status(400).json({
                    message:"All fields are required"
                });
            }
            if (name.trim().length<3){
                return res.status(400).json({
                    message:"Name must contain at least 3 characters"
                });
            }
            if(password.length<6){ 
                return res.status(400).json({
                    message:"Password must contaion at least 6 characters"
                });
            }
            
            const normalizedEmail=email.trim().toLowerCase();
            const existingFaculty=await Faculty.findOne({
                $or:[{email:normalizedEmail}, {employeeId:employeeId.trim()}]
            });
            if (existingFaculty){
                return res.status(409).json({
                    message: "Email or Employee Id already exists"
                } );
            }
            //hashh password before save
            const hashedPassword=await bcrypt.hash(password,10);
            const faculty=await Faculty.create({
                name: name.trim(),
                email: normalizedEmail,
                employeeId: employeeId.trim(),
                specialization: specialization.trim(),
                department: department.trim(),
                experience,
                password: hashedPassword,
                role: "faculty"
            });
            return res.status(201).json({
                message:"Faculty registered successfully",
                faculty:{
                    id: faculty._id,
                    name: faculty.name,
                    email: faculty.email,
                    employeeId: faculty.employeeId,
                    role: faculty.role
                }
            });
        }catch (error) {
            console.error("Regestration Error:", error);
            return res.status(500).json({
                message:"Error registration faculty",
                error:error.message
            });
        }
    };
    
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const accountType = String(req.body.role || "faculty").trim().toLowerCase();

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (!["faculty", "student"].includes(accountType)) {
            return res.status(400).json({
                message: "Choose Faculty or Student login"
            });
        }

        const account = accountType === "student"
            ? await Student.findOne({ email: email.trim().toLowerCase() }).select("+password")
            : await Faculty.findOne({ email: email.trim().toLowerCase() });

        if (!account || !account.password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const isMatch = await bcrypt.compare(
            password,
            account.password
        );
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        //jwt token create
        const storedRole = String(account.role || accountType).toLowerCase();
        const role = accountType === "student"
            ? "student"
            : storedRole === "admine" ? "admin" : storedRole;
        const token = jwt.sign(
            {
                id: account._id,
                role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        const accountData = accountType === "student"
            ? {
                id: account._id,
                name: account.name,
                email: account.email,
                role,
                department: account.department,
                semester: account.semester,
                enrollmentNumber: account.enrollmentNumber,
                phone: account.phone,
                address: account.address
            }
            : {
                id: account._id,
                name: account.name,
                email: account.email,
                role
            };

        return res.status(200).json({
            message: "Login successful",
            token,
            [accountType]: accountData
        });

    } catch (error) {
        console.error("Login Error:", error);

    return res.status(500).json({
        message: "Error logging in"
    });
}
};

//Get Faculty
export const getCurrentUser = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }
        const isStudent = req.user.role === "student";
        const account = isStudent
            ? await Student.findById(req.user.id)
            : await Faculty.findById(req.user.id).select("-password");

        if (!account) {
            return res.status(404).json({
                message: isStudent ? "Student not found" : "Faculty not found"
            });
        }

        return res.status(200).json({
            message: isStudent ? "Student fetched successfully" : "Faculty fetched successfully",
            [isStudent ? "student" : "faculty"]: account
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error fetching current user"
        });
    }
};
//Update Faculty
export const updateCurrentUser = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        if (req.user.role === "student") {
            const { phone, address } = req.body;
            const updates = {};

            if (phone !== undefined) {
                if (typeof phone !== "string" || !/^[0-9]{10}$/.test(phone.trim())) {
                    return res.status(400).json({
                        message: "Phone must contain 10 digits"
                    });
                }
                updates.phone = phone.trim();
            }

            if (address !== undefined) {
                if (typeof address !== "string" || address.trim().length < 5) {
                    return res.status(400).json({
                        message: "Address must contain at least 5 characters"
                    });
                }
                updates.address = address.trim();
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({
                    message: "Students can update phone and address only"
                });
            }

            const student = await Student.findByIdAndUpdate(
                req.user.id,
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
        }

        const { name, specialization, department, experience } = req.body;

        const updates = {};

        if (name !== undefined) {
            if (typeof name !== "string" || name.trim().length < 3) {
                return res.status(400).json({
                    message: "Name must contain at least 3 characters"
                });
            }
            updates.name = name.trim();
        }

        if (specialization !== undefined) {
            if (typeof specialization !== "string" || !specialization.trim()) {
                return res.status(400).json({
                    message: "Valid specialization is required"
                });
            }
            updates.specialization = specialization.trim();
        }

        if (department !== undefined) {
            if (typeof department !== "string" || !department.trim()) {
                return res.status(400).json({
                    message: "Valid department is required"
                });
            }
            updates.department = department.trim();
        }

        if (experience !== undefined) {
            if (
                typeof experience !== "number" ||
                experience < 0 ||
                experience > 50
            ) {
                return res.status(400).json({
                    message: "Experience must be between 0 and 50"
                });
            }
            updates.experience = experience;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update"
            });
        }

        const faculty = await Faculty.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }

        return res.status(200).json({
            message: "Faculty updated successfully",
            faculty
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error updating faculty"
        });
    }
};


















// export const registerStudent = async(req, res) => {
//     try{
//         const {name, email,password}=req.body;
//         if(
//             !isRequired(name) ||
//             !isRequired(email) ||
//             !isRequired(password)
//         ){
//             return res.status(400).json({
//                 message:"All fields are required"
//             });
//         }

//         if (!isValidName(name)){
//             return res.status(400).json({
//                 message:"Nmae must contain at least 2 characters"
//             });
//         }

//         if (!isValidEmail(email)){
//             return res.status(400).json({
//                 message: "Please enter a valid email"
//             });
//         }
//         if (!isValidPassword(password)) {
//             return res.status(400).json({
//                 message: "Password must contain at least 6 characters"
//             });
//         }

//         return res.status(200).json({
//             message: "All validations passed"
//         });

//     } catch (error) {
//         return res.status(500).json({
//             message: "Error registering student"
//         });
//     }
// };

// export const loginUser = async (req, res) => {
//     try {
//         const { email, password } = req.body;
//         if (!isRequired(email) || !isRequired(password)) {
//             return res.status(400).json({
//                 message: "Email and password are required"
//             });
//         }

//         if (!isValidEmail(email)) {
//             return res.status(400).json({
//                 message: "Please enter a valid email"
//             });
//         }
//         const faculty = await Faculty.findOne({
//             email: email.toLowerCase().trim()
//         });

//         if (!faculty) {
//             return res.status(401).json({
//                 message: "Invalid email or password"
//             });
//         }

//         const isMatch = await bcrypt.compare(
//             password,
//             faculty.password
//         );

//         if (!isMatch) {
//             return res.status(401).json({
//                 message: "Invalid email or password"
//             });
//         }
//         //tken generate

//         const token = jwt.sign(
//             {
//                 id: faculty._id,
//                 role: faculty.role
//             },
//             process.env.JWT_SECRET,
//             { expiresIn: "1d" }
//         );

//         return res.status(200).json({
//             message: "Login successful",
//             token: token,
//             facultyId: faculty._id
//         });

//     } catch (error) {
//         return res.status(500).json({
//             message: "Error logging in"
//         });
//     }
// };

// export const getCurrentUser = async (req, res) => {
//     try {
//         return res.status(200).json({
//             message: "Current user fetched successfully",
//             user: req.user
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error fetching current user"
//         });
//     }
// };

// export const updateCurrentUser = async (req, res) => {
//     try {
//         return res.status(200).json({
//             message: "Update current user"
//         });
//     } catch (error) {
//         return res.status(500).json({
//             message: "Error updating current user"
//         });
//     }
// };





































// //         if (!isValidPassword(password)) {
// //             return res.status(400).json({
// //                 message: "Password must contain at least 6 characters"
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Login validations passed"
// //         });

// //     } catch (error) {
// //         return res.status(500).json({
// //             message: "Error logging in"
// //         });
// //     }
// // };

// // export const getCurrentUser = async (req, res) => {
// //     try {
// //         return res.status(200).json({
// //             message: "Get current user"
// //         });
// //     } catch (error) {
// //         return res.status(500).json({
// //             message: "Error fetching current user"
// //         });
// //     }
// // };

// // export const updateCurrentUser = async (req, res) => {
// //     try {
// //         const { name, email } = req.body;

// //         if (name === undefined && email === undefined) {
// //             return res.status(400).json({
// //                 message: "Provide name or email to update"
// //             });
// //         }

// //         if (
// //             name !== undefined &&
// //             !isValidName(name)
// //         ) {
// //             return res.status(400).json({
// //                 message: "Invalid name"
// //             });
// //         }

// //         if (
// //             email !== undefined &&
// //             !isValidEmail(email)
// //         ) {
// //             return res.status(400).json({
// //                 message: "Invalid email"
// //             });
// //         }

// //         return res.status(200).json({
// //             message: "Update validations passed"
// //         });

// //     } catch (error) {
// //         return res.status(500).json({
// //             message: "Error updating user"
// //         });
// //     }
// // };

// // export const loginUser = async(req, res) => {
// //     try{
// //         res.send('Login student or faculty');
// //     }catch(error){
// //         res.send(500).send(error.message);
// //     }
  
// // };

// // export const getCurrentUser = async(req, res) => {
// //     try{
// //         res.send('Get currently logged-in user');
// //     }catch(error){
// //         res.send(500).send(error.message);
// //     }
// // };

// // export const updateCurrentUser = async(req, res) => {
// //     try{
// //         res.send('Update current user profile');
// //     }catch(error){
// //         res.send(500).send(error.message);
// //     }
    
// // };
