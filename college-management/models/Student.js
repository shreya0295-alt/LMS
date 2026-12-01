import mongoose from 'mongoose';
const studentSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Name is required'], minlength: [3, 'Name contain at least 3 characters'], maxlength: [50, 'Name cannot be 50 characters'], trim: true },
    email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email'] },
    dob: {
        type: Date, required: [true, 'Date of birth is required'],
        //     validate: { validator: function(value) {
        //         return value < new Date();
        //     },
        //     message: 'Date of birth must be in the past'
        // }
    },
    phone: { type: String, required: [true, 'Phone is required'], match: [/^[0-9]{10}$/, 'Phone must contain 10 digits'] },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: [true, 'Gender is required'] },
    address: { type: String, required: [true, 'Address is required'], minlength: [5, 'Address must be at least 5 characters'], trim: true },
    enrollmentNumber: { type: String, required: [true, 'Enrollment number is required'], unique: true, trim: true },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    semester: { type: Number, required: [true, 'Semester is required'], min: [1, 'Semester must be at least 1'], max: [8, 'Semester cannot exceed 8'] },
    admissionDate: {
        type: Date, required: [true, 'Admission date is required'],
        // validate: {
        //     validator: function(value) {
        //         return value <= new Date();
        //     },
        //     message: 'Admission date cannot be in the future'
        // }
    },
    status: { type: String, enum: ['Active', 'Inactive', 'Graduated'], default: 'Active' },
    password: { type: String, required: [true, 'Password is required'], minlength: [6, 'Password must contain at least 6 characters'], select: false },
    role: { type: String, enum: ['Student', 'student', 'Admin', 'admin'], default: 'student' }
}, {
    toJSON: {
        transform(_document, returnedObject) {
            delete returnedObject.password;
            return returnedObject;
        }
    }
});

export default mongoose.model('Student', studentSchema);
