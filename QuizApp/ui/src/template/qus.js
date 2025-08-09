import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Modal
} from "@mui/material";
import { Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import PersonAddAltSharpIcon from '@mui/icons-material/PersonAddAltSharp';
import CreateNewFolderSharpIcon from '@mui/icons-material/CreateNewFolderSharp';
import CancelPresentationIcon from '@mui/icons-material/CancelPresentation';
import AddBoxIcon from '@mui/icons-material/AddBox';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import '../css/qus.css';
import Swal from 'sweetalert2'
import MyBarChart from '../template/assets/studentChart';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};
const DynamicQuestionForm = () => {
  const [numQuestions, setNumQuestions] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [examCode, setExamCode] = useState('');
  const [addQuestion, setAddQuestion] = useState(false);
  const [addStudent, setStudent] = useState(false);
  const [name, setName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [PhoneNumber, setPhoneNumber] = useState(0);
  const [subjectname, setsubjectname] = useState('');
  const [subjectcode, setsubjectcode] = useState('');
  const [open, setOpen] = React.useState(false);
  const [students, setstudents] = useState([]);
  const [questionPapers, setquestionPapers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [allQuestionPapers, setAllQuestionPapers] = useState([]);
  const [allStudent, setAllStudent] = useState([]);
  const [searchQueryforstudent, setSearchQueryforstudent] = useState('');
  const [studentmarkdata, setStudentmarkdata] = useState([])
  const [loading, setLoading] = useState(false);



  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Handle input change for number of questions
  const handleNumQuestionsChange = (e) => {
    setNumQuestions(parseInt(e.target.value));
    if (numQuestions === '') {
      console.log(numQuestions)
      const initialQuestions = Array(parseInt(e.target.value)).fill({
        id: 0,
        question: "",
        type: "FIB",
        correctAnswer: "",
        choices: []
      });
      setQuestions(initialQuestions);
    }
  };
  // Handle individual question field change
  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index] = {
      ...updatedQuestions[index],
      [field]: value,
    };
    updatedQuestions[index].id = index + 1
    setQuestions(updatedQuestions);
  };
  // exam question sumbit
  const handleAddQuestion = async () => {
    if (examCode === '') {
      alert("pls give exam code")
    } else {
      const data = {
        examCode: examCode,
        questions: questions,
        TotalMark: numQuestions
      };
      try {
        const response = await fetch('http://localhost:5000/Addquestions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
        const result = await response.json();
        if (result.flag === false) {
          Swal.fire({
            title: 'Error!',
            text: result.mess,
            icon: 'error',
            confirmButtonText: 'Cool'
          })
        } else {
          Swal.fire({
            title: 'success!',
            text: result.mess,
            icon: 'success',
            confirmButtonText: 'Cool'
          }).then((result) => {
            if (result.isConfirmed) {
              window.location.reload();
            }
          });
        }
      } catch (error) {
        console.error('Error during POST request:', error);
      }
    }
  };
  // add student
  const handleAddStudentDetails = async () => {
    const data = {
      name: name,
      class: studentClass,
      PhoneNumber: PhoneNumber
    };

    try {
      const response = await fetch('http://localhost:5000/AddStudents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (result.flag === false) {
        Swal.fire({
          title: 'Error!',
          text: result.mess,
          icon: 'error',
          confirmButtonText: 'Cool'
        })
      } else {
        Swal.fire({
          title: 'success!',
          text: result.mess,
          icon: 'success',
          confirmButtonText: 'Cool'
        }).then((result) => {
          if (result.isConfirmed) {
            window.location.reload();
          }
        });
      }
    } catch (error) {
      console.error('Error during POST request:', error);
    }
  };
  // add student
  const handleAddsubjectDetails = async () => {
    const data = {
      subjectname: subjectname,
      subjectcode: subjectcode,
    };

    try {
      const response = await fetch('http://localhost:5000/Addsubject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      console.log('Response:', result);
      window.location.reload();
    } catch (error) {
      console.error('Error during POST request:', error);
    }
  };
  const handleGetStudent = (studentId) => {
    // Perform the GET request here
    setLoading(true); // Show loading state

    fetch(`http://localhost:5000/api/student?studentId=${studentId}`)
      .then((response) => response.json())
      .then((data) => {
        console.log('Student Data:', data);
        setStudentmarkdata(data)
      })
      .catch((error) => {
        console.error('Error fetching student data:', error);
      });
  };
  useEffect(() => {
    async function fetchQuestions() {
      try {
        const response = await fetch(`http://localhost:5000/getStudent`, {
          method: 'GET',
        });
        const result = await response.json();

        // Store the full data in `allQuestionPapers` for reference
        setstudents(result.student);
        setAllStudent(result.student)
        setAllQuestionPapers(result.examname);
        setquestionPapers(result.examname); // Display all initially
      } catch (error) {
        console.error("Error fetching questions:", error);
      }
    }

    fetchQuestions();
  }, []); // Run only once on component mount

  // Run filtering when searchQuery changes
  useEffect(() => {
    const filtered = searchQuery.trim() !== ""
      ? allQuestionPapers.filter(item => item.examCode.includes(searchQuery.toUpperCase()))
      : allQuestionPapers;

    setquestionPapers(filtered);
  }, [searchQuery, allQuestionPapers]); // Re-run filter only when searchQuery or full list changes

  useEffect(() => {
    const filtered = allStudent.filter(student =>
      student.name.toLowerCase().includes(searchQueryforstudent.toLowerCase()) ||
      student.class.toLowerCase() === searchQueryforstudent.toLowerCase()
    );
    setstudents(filtered);
  }, [searchQueryforstudent, allStudent, studentmarkdata, loading]);
  if (!studentmarkdata.c) {

  }
  return (
    <>
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',  // Align items to the right
        alignItems: 'center',  // Vertically align the buttons
        width: '100%',
        background: 'rgba(255, 255, 255, 0.25)',
        boxShadow: '0 8px 8px 0 rgba(31, 38, 135, 0.37)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        borderRadius: '10px',
        border: '1px solid rgba(255, 255, 255, 0.18)'
      }}>
        <Button sx={{ marginRight: "1rem", marginTop: "0.5rem", marginBottom: "0.5rem" }}
          variant="contained"
          color="primary"
          startIcon={<PersonAddAltSharpIcon />}
          onClick={() => setStudent(true)}

        >
          Add Student
        </Button>
        <Button sx={{ marginTop: "0.5rem", marginBottom: "0.5rem" }}
          variant="contained"
          color="primary"
          startIcon={<CreateNewFolderSharpIcon />}
          onClick={() => setAddQuestion(true)}
        >
          Add Exam
        </Button>
      </div>
      <center>
        {addQuestion ? (<Box sx={{ padding: 3, width: '80%' }}>

          <div>

            <Modal
              keepMounted
              open={open}
              onClose={handleClose}
              aria-labelledby="keep-mounted-modal-title"
              aria-describedby="keep-mounted-modal-description"
            >
              <Box sx={style}>
                <Typography id="keep-mounted-modal-title" variant="h6" component="h2">
                  Add subject code
                </Typography>
                <Typography id="keep-mounted-modal-description" sx={{ mt: 2 }}>
                  <FormControl fullWidth margin="normal">
                    <TextField
                      label="Subject Name"
                      type="text"
                      variant="outlined"
                      value={subjectname}
                      onChange={(e) => setsubjectname(e.target.value)}
                      required
                    />
                  </FormControl>
                  <FormControl fullWidth margin="normal">
                    <TextField
                      label="Roll No"
                      type="text"
                      variant="outlined"
                      value={subjectcode}
                      onChange={(e) => setsubjectcode(e.target.value)}
                      required
                    />
                  </FormControl>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAddsubjectDetails}
                    sx={{ mt: 2 }}
                  >
                    Submit Student Details
                  </Button>
                </Typography>
              </Box>
            </Modal>
          </div>
          <Typography variant="h4" gutterBottom sx={{ textAlign: "left" }}>
            Create Questions Form
            <div className="addquestion">
              <Button variant="contained" onClick={handleOpen} sx={{ marginRight: 2 }}> <AddBoxIcon /> Add subject code </Button>

              <Button sx={{ marginTop: "0.5rem", marginBottom: "0.5rem", marginRight: 0 }}
                variant="contained"
                onClick={() => setAddQuestion(false)}
              >
                <CancelPresentationIcon />
              </Button>
            </div>
          </Typography>
          <FormControl fullWidth margin="normal">
            <TextField
              label="Number of Questions"
              type="number"
              variant="outlined"
              value={numQuestions}
              onChange={handleNumQuestionsChange}
            />
          </FormControl>
          <FormControl fullWidth margin="normal">
            <TextField
              label="Exam Code"
              type="text"
              variant="outlined"
              value={examCode}
              onChange={(e) => setExamCode(e.target.value)} // Update exam code on input change
              required
            />
          </FormControl>
          {Array.from({ length: numQuestions }, (_, index) => (
            <Box
              key={index}
              sx={{
                border: '1px solid #ccc',
                borderRadius: 2,
                padding: 2,
                marginBottom: 3,
              }}
            >
              <Typography variant="h6" gutterBottom>
                Question {index + 1}
              </Typography>

              <FormControl fullWidth margin="normal">
                <TextField
                  label="Question Text"
                  variant="outlined"
                  value={questions[index]?.question || ""}
                  onChange={(e) =>
                    handleQuestionChange(index, "question", e.target.value)
                  }
                />
              </FormControl>

              <FormControl fullWidth margin="normal">
                <InputLabel id={`question-type-${index}`}>Type</InputLabel>
                <Select
                  labelId={`question-type-${index}`}
                  value={questions[index]?.type || "FIB"}
                  onChange={(e) => handleQuestionChange(index, "type", e.target.value)}
                  label="Type"
                >
                  <MenuItem value="FIB">Fill in the Blank (FIB)</MenuItem>
                  <MenuItem value="MCQs">Multiple Choice (MCQs)</MenuItem>
                </Select>
              </FormControl>

              {questions[index]?.type === "MCQs" && (
                <FormControl fullWidth margin="normal">
                  <TextField
                    label="Choices (comma-separated)"
                    variant="outlined"
                    value={questions[index]?.choices?.join(",") || ""}
                    onChange={(e) =>
                      handleQuestionChange(
                        index,
                        "choices",
                        e.target.value.split(",")
                      )
                    }
                  />
                </FormControl>
              )}

              <FormControl fullWidth margin="normal">
                <TextField
                  label="Correct Answer"
                  variant="outlined"
                  value={questions[index]?.correctAnswer || ""}
                  onChange={(e) =>
                    handleQuestionChange(index, "correctAnswer", e.target.value)
                  }
                />
              </FormControl>
            </Box>
          ))}
          <Button
            variant="contained"
            color="primary"
            onClick={handleAddQuestion}
            sx={{ mt: 2 }}
          >
            Submit Questions
          </Button>
        </Box>) : (<></>)}
        {addStudent ? (
          <Box sx={{ padding: 3, width: '80%' }}>
            <Typography variant="h4" gutterBottom sx={{ textAlign: "left" }}>
              Add Student Details
              <div className="addstudent">
                <Button
                  sx={{ marginTop: "0.5rem", marginBottom: "0.5rem", marginRight: 0 }}
                  variant="contained"
                  onClick={() => setStudent(false)}  // Close form on button click
                >
                  <CancelPresentationIcon />
                </Button>
              </div>

            </Typography>

            {/* Name input */}
            <FormControl fullWidth margin="normal">
              <TextField
                label="Name"
                type="text"
                variant="outlined"
                value={name}  // Add a state for this in your component
                onChange={(e) => setName(e.target.value)}
                required
              />
            </FormControl>

            {/* Class input */}
            <FormControl fullWidth margin="normal">
              <TextField
                label="Roll No"
                type="text"
                variant="outlined"
                value={studentClass}  // Add a state for this in your component
                onChange={(e) => setStudentClass(e.target.value)}
                required
              />
            </FormControl>

            {/* Number of Exams Attended input */}
            <FormControl fullWidth margin="normal">
              <TextField
                label="phone Number"
                type="phone"
                variant="outlined"
                value={PhoneNumber}  // Add a state for this in your component
                onChange={(e) => setPhoneNumber(e.target.value)}  // Update the state on input change
                required
              />
            </FormControl>

            {/* Submit Button */}
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddStudentDetails}  // Handle the form submission
              sx={{ mt: 2 }}
            >
              Submit Student Details
            </Button>
          </Box>
        ) : (<></>)}
      </center>
      <br />
      <Grid container spacing={3} >
        {/* Students Table */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Students
            <TextField
              variant="outlined"
              placeholder="Search by name"
              value={searchQueryforstudent}
              onChange={(e) => setSearchQueryforstudent(e.target.value)}
              InputProps={{
                style: { height: '30px', margin: '0 10px' }, // Adjust height and padding
              }}
            />
          </Typography>

          <TableContainer component={Paper} sx={{ maxHeight: '20rem', overflow: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Class</TableCell>
                  <TableCell>Exams Attended</TableCell>
                  <TableCell>View</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((student, index) => (
                  <TableRow key={index}>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{student.class}</TableCell>
                    <TableCell>{student.numberOfExamsAttended}</TableCell>
                    <TableCell><RemoveRedEyeIcon onClick={() => handleGetStudent(student.id)} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>

        {/* Question Papers Table */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Question Papers
            <TextField
              variant="outlined"
              placeholder="Search by name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                style: { height: '30px', margin: '0 10px' }, // Adjust height and padding
              }}
            />
          </Typography>
          <TableContainer component={Paper} sx={{ maxHeight: '20rem', overflow: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Exam Code</TableCell>
                  <TableCell>Total Mark</TableCell>
                  <TableCell>Date of Exam</TableCell>
                  <TableCell>View</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {questionPapers.map((paper, index) => (
                  <TableRow key={index}>
                    <TableCell>{paper.examCode}</TableCell>
                    <TableCell>{paper.TotalMark}</TableCell>
                    <TableCell>{new Date(paper.dateOfExam).toLocaleDateString()}</TableCell>
                    <TableCell>< RemoveRedEyeIcon onClick /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Grid>


      <div>
        <h1>Student Marks</h1>
        {studentmarkdata.c ? (
          <MyBarChart key={"key1"} data={studentmarkdata.c} />

        ) : (
          <Typography variant="body1">No data available. Please select a student to view marks.</Typography>
        )}
      </div>


    </>

  );
};

export default DynamicQuestionForm;
