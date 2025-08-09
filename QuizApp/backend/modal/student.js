// models/Student.js

import mongoose from 'mongoose';
const Schema = mongoose.Schema;

const studentSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    RollNo: {
        type: String,
        required: true,
        unique: true
    },
    numberOfExamsAttended: {
        type: Number,
        default: 0
    },
    PhoneNumber:{
        type: Number,
        require:true
    }
});

const Student = mongoose.model('Student', studentSchema);
export default  Student;
