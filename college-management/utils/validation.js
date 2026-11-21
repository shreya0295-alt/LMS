import mongoose from "mongoose";
//Name validation
export const isValidName=(name)=> {
    return( typeof name==="string" &&
        name.trim().length >=2
    );
};

//EmailValidation
export const isValidEmail=(email) =>{
    return(typeof email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    );
};

//Password validation
export const isValidPassword = (password) => {
    return (
        typeof password === "string" &&
        password.length >= 6
    );
};

//Required field validation
export const isRequired = (value) => {
    return (
        typeof value === "string" && value.trim().length > 0
    );
};

// MongoDB ID validation
export const isValidId = (id) => {
    return mongoose.isValidObjectId(id);
};

// 6. Department validation
export const isValidDepartment = (department) => {
    return (
        typeof department === "string" && department.trim().length >= 2
    );
};

// 7. Course name validation
export const isValidCourseName = (courseName) => {
    return (
        typeof courseName === "string" && courseName.trim().length >= 2
    );
};    