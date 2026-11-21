import mongoose from 'mongoose';
const courseSchema = new mongoose.Schema({
    courseName: { type: String, required: [true, 'Course name is required'], minlength: [3, 'Course name can be at least 3 characters'], maxlength: [100, 'Course name cannot be 100 characters'], trim: true },
    courseCode: { type: String, required: [true, 'Course code is required'], unique: true, uppercase: true, trim: true, match: [/^[A-Z0-9-]+$/, 'Course code must contain letters, numbers or hyphens'] },
    description: { type: String, required: [true, 'Description is required'], minlength: [10, 'Description can be at least 10 characters'], maxlength: [500, 'Description cannot be 500 characters'], trim: true },
    department: { type: String, required: [true, 'Department is required'], trim: true },

    semester: {
        type: Number, required: [true, 'Semester is required'],
        min: [1, 'Semester must be at least 1'], max: [8, 'Semester cannot exceed 8']
    }
});

export default mongoose.model('Course', courseSchema);
