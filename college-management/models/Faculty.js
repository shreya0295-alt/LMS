import mongoose from 'mongoose';
const facultySchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Name is required'], minlength: [3, 'Name must contaion at least 3 characters'], maxlength: [50, 'Name cannot 50 characters'], trim: true },
    email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email'] },
    password: { type: String, required: [true, "Password is required"], minlength: [6, "Password must contain at least 6 characters"] },
    employeeId: { type: String, required: [true, 'Employee ID is required'], unique: true, trim: true },
    specialization: { type: String, required: [true, 'Specialization is required'], minlength: [2, 'Specialization can be at least 2 characters'], trim: true },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    experience: { type: Number, required: [true, 'Experience is required'], min: [0, 'Experience cannot be negative'], max: [50, 'Experience cannot exceed 50 years'] },
    role: { type: String, required: [true, 'Role is required'], enum: ['Null', 'faculty', 'Admine'], default: "faculty" }
});

export default mongoose.model('Faculty', facultySchema);
