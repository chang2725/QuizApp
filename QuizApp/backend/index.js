// Import required modules
import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import cors from 'cors';
import morgan from 'morgan';
import * as logic from './businesslogic.js'; // Importing your business logic
import Student from './modal/student.js'; // Adjust the import based on your file structure
import Subject from './modal/subjectcode.js'; // Adjust the import based on your file structure
import QuestionPaper from './modal/questionpaper.js'; // Adjust the import based on your file structure
import StudentQuizResult from './modal/StudentQuizResult.js'; // Adjust the import based on your file structure

// Create an instance of the Express app
const app = express();

// Middleware setup
app.use(cors()); 
app.use(bodyParser.json()); 
app.use(bodyParser.urlencoded({ extended: true })); 
app.use(morgan('dev')); 

// MongoDB connection
mongoose.connect("mongodb+srv://changvijay:1101@cluster0.hbcoc0s.mongodb.net/QUIZAPP", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB'))
.catch((err) => console.error('MongoDB connection error:', err));

// get question paper
app.get('/student/getqus', async (req, res) => {
    const { RollNo, examcode } = req.query;
    const isvalid = await logic.questionpapervalid(RollNo,examcode);
    console.log(isvalid);
    res.status(201).json(isvalid);
});

// set question paper
app.post('/Addquestions', async (req, res) => {
    try {
        const newData = new QuestionPaper({
            examCode: req.body.examCode,
            questions: req.body.questions,
            TotalMark: req.body.TotalMark
        });
        const isvalid = await logic.examvalidation(req.body.examCode);
        const questionpapervalid = await logic.questionvalidation(req.body.questions)
        if (isvalid.flag && questionpapervalid.flag) {
            const savedData = await newData.save();
            res.status(201).json(isvalid);
        } else {
            if(!isvalid.flag){
                res.status(400).json(isvalid);
            }else{
                res.status(400).json(questionpapervalid);
            }
        }
    } catch (err) {
        res.status(500).json({ message: 'Error saving data', error: err });
    }
    
});

// save student answers
app.post('/mcq/saveResult', async (req, res) => {
    try {
        const newResult = new StudentQuizResult(req.body);
        await logic.setresultdetalis(newResult);
        const savedResult = await newResult.save();
        res.status(201).json(savedResult);

    } catch (error) {
        res.status(500).json({ message: 'Error saving quiz result', error });
    }
});

// add student 
app.post('/AddStudents', async (req, res) => {
    try {
        const newData = new Student({
            name: req.body.name,
            RollNo: req.body.class,
            PhoneNumber: req.body.PhoneNumber
        });
        console.log(req.body)
        const savedData = await newData.save();
        res.status(201).json({flag:true, mess: "Student Add success"});
    } catch (err) {
        console.log(err)
        res.status(500).json({flag:false, mess: "something want worng!"});
    }
});

// Add subject
app.post('/Addsubject', async (req, res) => {
    try {
        const newData = new Subject({
            subjectname: req.body.subjectname,
            subjectcode: req.body.subjectcode,
        });
        console.log(req.body)
        const savedData = await newData.save();
        res.status(201).json(savedData);
    } catch (err) {
        res.status(500).json({ message: 'Error saving data', error: err });
    }
});

// get student and exam details to shoe in table admin
app.get('/getStudent', async (req, res) => {

    const isvalid = await logic.getStudent();
    res.status(201).json(isvalid);
});

// student data for Admin details
app.get('/api/student',async (req, res) => {
    const studentId = req.query.studentId;
    const isvalid = await logic.getStudentByid(studentId);
    res.status(201).json(isvalid);
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
