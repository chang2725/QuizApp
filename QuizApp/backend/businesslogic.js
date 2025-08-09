import morgan from 'morgan';
import Student from './modal/student.js';
import subject from './modal/subjectcode.js';
import QuestionPaper from './modal/questionpaper.js';
import StudentQuizResult from './modal/StudentQuizResult.js';
import twilio from 'twilio';
import axios from 'axios';
const client = new twilio('AC785c1a68e98f3b715d100ad4257e352c', '17eca52db24d80e7100068a4af1d7e75');
async function getStudentByRollNo(rollNo) {
    try {
      const student = await Student.findOne({ RollNo: rollNo });
      return student;
    } catch (error) {
      console.error('Error finding student:', error);
    }
  }
async function getExambyExamCode(examcode) {
    try {
      const Exam = await QuestionPaper.findOne({ examCode: examcode });
      return Exam;
    } catch (error) {
      console.error('Error finding student:', error);
    }
}

export async function examvalidation(examCode) {
    try {
        let flag = true;
        let mess = "saved success";
        const subjectCodes = await subject.find({}, { _id: 0, subjectcode: 1 });
        const subcodelist = subjectCodes.map(element => element.subjectcode);
        const subcode = examCode.split("_")[0];
        if (!subcodelist.includes(subcode)) {
            flag = false;
            mess = "subcode is invaild please check subject code or create new one "
            return { flag: flag, mess: mess };
        }
        const examame = await QuestionPaper.find({}, { _id: 0, examCode: 1 });
        const examamelist = examame.map(ele => ele.examCode);
        if (examamelist.includes(examCode)) {
            flag = false;
            mess = "exam name is all ready exit"
            return { flag: flag, mess: mess };
        }

        return { flag: flag, mess: mess };

    }
    catch (error) {
        console.error("Error fetching subject codes:", error);
        return { flag: false, mess: "somethins want worng" };
    }
}

export async function questionvalidation(que) {
    try {
        let flag = true;
        let mess = "save success";
        console.log(que.lenght)
        // if (que.lenght === undefined) {
        //     flag = false
        //     mess = "question paper have some empty values"
        // }
        // console.log(que)
        // que.forEach(element => {
        //     if (element.question === "" || element.correctAnswer === "") {
        //         console.log(element.id)
        //         flag = false
        //         mess = "question paper have some empty values"
        //     }
        // });
        return { flag, mess }
    }
    catch (error) {

    }
}

export async function questionpapervalid(RollNo, examcode) {
    const student = await Student.find({}, { _id: 0, RollNo: 1 })
    const studentlist = student.map(ele => ele.RollNo);
    if (!(studentlist.includes(RollNo))) {
        return { flag: false, mess: "student RollNo is invalid" };
    }
    const allow = await StudentQuizResult.find({ examCode: examcode, StudentName: RollNo })
    console.log(RollNo, examcode)
    if (allow.length !== 0) {
        return { flag: false, mess: "exam alread attened" };
    }
    const exams = await QuestionPaper.find({ examCode: examcode });
    if(exams.length == 0){
        return { flag: false, mess: "invalid exam code!" };

    }
    return { flag: true, mess: "start your exam", qus: exams};

}

export async function getStudent(){
    const student = await Student.find();
    const examname = await QuestionPaper.find();

    return {student,examname}
}

export async function setresultdetalis(data){
    try {

        
        try {
            const studentdetail = await getStudentByRollNo(parseInt(data.StudentName));
            const Exam = await getExambyExamCode(data.examCode)
            const studentlistvalue = Exam.studentlist
            studentlistvalue.push(studentdetail.RollNo)
            const filterForexam = { examCode: Exam.examCode };
            const updateForexam = {
                $set: { studentlist: studentlistvalue},
            };

            console.log(Exam)

            const filterForstudent = { rollNo: studentdetail.rollNo };
            const updateForstudent = {
                $set: { numberOfExamsAttended: studentdetail.numberOfExamsAttended + 1 },
            };
    
            const result1 = await Student.updateOne(filterForstudent, updateForstudent);
            const result2 = await QuestionPaper.updateOne(filterForexam, updateForexam);
    
            //console.log(`${result} document(s) updated`);
            
        } catch (error) {
            console.error(error);
        } finally {
            mongoose.connection.close();
        }


        //#region SMS code
        // const to = 'whatsapp:+917708898256'; // Recipient's WhatsApp number
        // const templateName = 'exam_result_notification'; // Approved template name (Twilio sandbox may not use this directly)
        // const templateParams = [data.StudentName, data.Mark, data.examCode]; // Dynamic data from `data` object
        // Create the message body dynamically
        //const str = `Your son/daughter ${templateParams[0]} obtained ${templateParams[1]} marks in ${templateParams[2]}.`;
        // Send the WhatsApp message
        // const message = await client.messages.create({
        //     from: 'whatsapp:+14155238886', // Twilio's sandbox WhatsApp number
        //     to: to, // Recipient's WhatsApp number
        //     body: str
        // });
        //#endregion
        
 
    } catch (error) {
        console.error("Error sending WhatsApp message:", error.message);
    }
}

export async function getStudentByid(RollNo){
    const studentdetail = await getStudentByRollNo(RollNo);
    const resultDetail = await StudentQuizResult.find({ StudentName: RollNo });
    let failcount = 0
    resultDetail.forEach(element => {
        const myArray = element.Mark.split("/");
        const passmark = Math.floor(myArray[1] / 2)
        if(passmark > myArray[0]){
            failcount++
        }
    });
    const failpercentage = (failcount/resultDetail.length) * 100

    const results = await StudentQuizResult.aggregate([
        {
          $group: {
            _id: {
              month: { $month: "$submissionDate" },
              year: { $year: "$submissionDate" }
            },
            exams: { $push: "$$ROOT" }
          }
        },
        {
          $project: {
            _id: 0,
            month: {
              $switch: {
                branches: [
                  { case: { $eq: ["$_id.month", 1] }, then: "Jan" },
                  { case: { $eq: ["$_id.month", 2] }, then: "Feb" },
                  { case: { $eq: ["$_id.month", 3] }, then: "Mar" },
                  { case: { $eq: ["$_id.month", 4] }, then: "Apr" },
                  { case: { $eq: ["$_id.month", 5] }, then: "May" },
                  { case: { $eq: ["$_id.month", 6] }, then: "Jun" },
                  { case: { $eq: ["$_id.month", 7] }, then: "Jul" },
                  { case: { $eq: ["$_id.month", 8] }, then: "Aug" },
                  { case: { $eq: ["$_id.month", 9] }, then: "Sep" },
                  { case: { $eq: ["$_id.month", 10] }, then: "Oct" },
                  { case: { $eq: ["$_id.month", 11] }, then: "Nov" },
                  { case: { $eq: ["$_id.month", 12] }, then: "Dec" }
                ],
                default: "Other"
              }
            },
            year: "$_id.year",
            exams: 1
          }
        }
      ])


      const transformData = (data) => {
        return data.reduce((monthAcc, { month, year, exams }) => {
          const monthKey = month.toLowerCase(); // e.g., 'Nov' -> 'nov'
      
          // Group exams by their examCode's secondary part
          const groupedExams = exams.reduce((examAcc, exam) => {
            const examGroup = exam.examCode.split('_')[1]; // Extract EXAM101, EXAM102, etc.
      
            if (!examAcc[examGroup]) {
              examAcc[examGroup] = [];
            }
      
            // Add the formatted exam details
            examAcc[examGroup].push({
              examCode: exam.examCode,
              Mark: exam.Mark
            });
      
            return examAcc;
          }, {});
      
          // Add to the final result object under the month
          monthAcc[monthKey] = groupedExams;
          return monthAcc;
        }, {});
      };
      const chartData = transformData(results)
    // const groupedData = resultDetail.reduce((acc, item) => {
    //     const examGroup = item.examCode.split('_')[1]; // Extract EXAM101, EXAM102, etc.
    //     if (!acc[examGroup]) {
    //       acc[examGroup] = [];
    //     }
    //     const newItem = {
    //         examCode:item.examCode,
    //         Mark:item.Mark
    //     }
    //     acc[examGroup].push(newItem);
    //     return acc;
    //   }, {});
      
      //console.log(groupedData);

    return {A:failpercentage, c:chartData}
}

