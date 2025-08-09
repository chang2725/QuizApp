// models/StudentQuizResult.js

import mongoose from 'mongoose';
const Schema = mongoose.Schema;

const studentQuizResultSchema = new Schema({
    StudentName: {
        type: String,
        required: true
    },
    examCode: {
        type: String,
        required: true
    },
    Mark: {
        type: String,
        required: true
    },
    InCorrectAnswer: {
        type: [Number],  // Array of question IDs
        required: true
    },
    submissionDate: {
        type: Date,
        default: Date.now
    }
});

const StudentQuizResult = mongoose.model('StudentQuizResult', studentQuizResultSchema);
export default StudentQuizResult;
