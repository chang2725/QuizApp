import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  Typography,
  FormControl,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  Slider,
} from "@mui/material";
import '../css/ans.css';
import Swal from 'sweetalert2'


const StudentQuizForm = () => {
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [studentAnswers, setStudentAnswers] = useState([]); // Initialize as an empty array
  const [showQuiz, setShowQuiz] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [mark, setMark] = useState(0);
  const [incrtlist, setIncrtlist] = useState([]);
  const [timer, setTimer] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [sumbitstatus, setSumbitstatus] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [quiz, setQuiz] = useState([]);

  const handleStartQuiz = async (event) => {
    event.preventDefault(); // Prevents page refresh

    if (studentName && studentClass) {
      
      try {
        const response = await fetch(`http://localhost:5000/student/getqus?RollNo=${studentName}&examcode=${studentClass}`, {
          method: 'GET',
        });
        const result = await response.json();
        if (result.flag) {
          Swal.fire({
            title: 'success!',
            text: result.mess,
            icon: 'success',
            confirmButtonText: 'Cool'
          }).then(async (swalResult) => {
            if (swalResult.isConfirmed) {
              setQuiz(result.qus[0].questions);
              const quizTime = 10 * result.qus[0].questions.length; // Set the time based on the number of questions
              setTimer(quizTime); // Initialize the timer
              setTotalTime(quizTime);
              setStudentAnswers(Array(result.qus[0].questions.length).fill("")); // Initialize answers
              setSumbitstatus(false);
              setShowQuiz(true);
            }
          });
        }else{
          Swal.fire({
            title: 'Error!',
            text: result.mess,
            icon: 'error',
            confirmButtonText: 'Cool'
          })
        }
      } catch (error) {
        console.error('Error during GET request:', error);
      }
    } else {
      setSumbitstatus(true);
    }
  };


  const handleSubmit = useCallback(async (e) => {
    if (e) e.preventDefault();
    setTimer(0);
    setIsButtonDisabled(true);
    let score = 0;
    let incorrectQuestions = [];

    quiz.forEach((q, index) => {
      const isCorrect = studentAnswers[index] === q.correctAnswer;
      if (isCorrect) {
        score += 1;
      } else {
        incorrectQuestions.push(q.id);
        //console.log(q.id,incorrectQuestions)
      }
    });

    setMark(score);
    setIncrtlist(incorrectQuestions);
    setShowAnswers(true);
    setCountdown(0)
    const totalstring = score + incorrectQuestions.length
    var data = {
      StudentName: studentName,
      Mark: `${score}/${totalstring}`,
      examCode: studentClass,
      InCorrectAnswer: incorrectQuestions
    }

    try {
      const response = await fetch('http://localhost:5000/mcq/saveResult', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      console.log('post:', data);

      const result = await response.json();
      console.log('Response:', result);
    } catch (error) {
      console.error('Error during POST request:', error);
    }



  }, [studentAnswers, quiz, studentClass, studentName]);

  useEffect(() => {
    if (showQuiz && timer > 0) {
      const intervalId = setInterval(() => {
        setTimer((prev) => prev - 1);
        setCountdown(((timer - 1) / totalTime) * 100);
      }, 1000);
      if (totalTime / 2 === timer) {
        alert("Half time over, make it fast!");
      }
      if (timer === 1) {
        setIsButtonDisabled(true);
        handleSubmit();
      }

      return () => clearInterval(intervalId);
    }
  }, [showQuiz, timer, totalTime, handleSubmit]);

  const handleAnswerChange = (index, value) => {
    const updatedAnswers = [...studentAnswers];
    updatedAnswers[index] = value;
    setStudentAnswers(updatedAnswers);
  };

  return (
    <Box sx={{ padding: 3 }}>
      {!showQuiz ? (
        <center>
          <div className="studentdetails">
            <Box>
              <Typography variant="h4" gutterBottom>
                Enter Your Details
              </Typography>
              <form onSubmit={handleStartQuiz}>
                <FormControl fullWidth margin="normal">
                  <TextField
                    label="Name"
                    variant="outlined"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                    error={sumbitstatus && !studentName}
                    helperText={sumbitstatus && !studentName ? 'Name is required' : ''}
                  />
                </FormControl>

                <FormControl fullWidth margin="normal">
                  <TextField
                    label="Exam Code"
                    variant="outlined"
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    required
                    error={sumbitstatus && !studentClass}
                    helperText={sumbitstatus && !studentClass ? 'Class is required' : ''}
                  />
                </FormControl>

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  sx={{ mt: 2 }}
                >
                  Start Quiz
                </Button>
              </form>
            </Box>
          </div>
        </center>
      ) : (
        <>
          <Typography variant="h5" gutterBottom>
            Timer: {Math.floor(timer / 60)}:{("0" + (timer % 60)).slice(-2)}
            <Slider disabled value={countdown} aria-label="Disabled slider" style={{ color: 'red' }} />
          </Typography>
          {quiz.map((q, index) => (
            <Box key={index} sx={{ marginBottom: 3 }}>
              <Typography variant="h6" gutterBottom>
                {index + 1}. {q.question}
              </Typography>

              {q.type === "MCQs" ? (
                <FormControl component="fieldset">
                  <RadioGroup
                    value={studentAnswers[index]}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                  >
                    {q.choices.map((choice, i) => (
                      <FormControlLabel
                        key={i}
                        value={choice}
                        control={<Radio />}
                        label={choice}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              ) : (
                <FormControl fullWidth margin="normal">
                  <TextField
                    label="Your Answer"
                    variant="outlined"
                    placeholder="Enter your answer"
                    value={studentAnswers[index]}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                  />
                </FormControl>
              )}
            </Box>
          ))}

          <Button
            type="submit"
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={isButtonDisabled}
            sx={{ mt: 2 }}
          >
            Submit Answers
          </Button>

          {showAnswers && (
            <Box sx={{ marginTop: 4 }}>
              <Alert severity="info">
                <Typography variant="h6">Quiz Results</Typography>
                {quiz.map((q, index) => {
                  const isCorrect = studentAnswers[index] === q.correctAnswer;
                  const color = isCorrect ? "green" : "red";

                  return (
                    <Box
                      key={index}
                      sx={{ marginTop: 2, padding: 2 }}
                      style={{ backgroundColor: color }}
                    >
                      <Typography>
                        <strong>Question:</strong> {q.question}
                      </Typography>
                      <Typography>
                        <strong>Your Answer:</strong> {studentAnswers[index]}
                      </Typography>
                      <Typography>
                        <strong>Correct Answer:</strong> {q.correctAnswer}
                      </Typography>
                    </Box>
                  );
                })}

                <Typography variant="h6" sx={{ marginTop: 2 }}>
                  Total Marks: {mark}
                </Typography>

                {incrtlist.length > 0 && (
                  <Typography variant="h6" sx={{ marginTop: 2 }}>
                    Incorrect Questions IDs: {incrtlist.join(", ")}
                  </Typography>
                )}
              </Alert>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default StudentQuizForm;
