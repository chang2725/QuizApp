import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true
    },
    question: {
        type: String,
        required: true
    },
    choices: [{
        type: String,
    }],
    correctAnswer: {
        type: String,
        required: true
    },
    type: {
        type: String,
        default: "FIB"
    }
});

const questionPaperSchema = new mongoose.Schema({
    examCode: {
        type: String,
        required: true,
        unique: true
    },
    questions: [questionSchema],
    TotalMark: {
        type: Number,
        require: true
    },
    dateOfExam: {
        type: Date,
        default: Date.now
    },
    studentlist:{
        type:[]
    }
});
const QuestionPaperModel = mongoose.model('questionpapers', questionPaperSchema);
export default QuestionPaperModel;
