// models/Student.js

import mongoose from 'mongoose';
const Schema = mongoose.Schema;

const subjectSchema = new Schema({
    subjectname: {
        type: String,
        required: true
    },
    subjectcode: {
        type: String,
        required: true
    },
    numberexam: {
        type: Number,
        default: 0
    }
});

const Subject = mongoose.model('subject', subjectSchema);
export default Subject;  
