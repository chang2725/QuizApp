import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';

// Function to process data dynamically
const processData = (data) => {
    const examCategories = Object.keys(data); // ["dec", "nov"]
    const subjects = ["TAM", "ENG", "MAT", "SCI", "SOC"];
    console.log(examCategories)

    return subjects.map((subject) => {
        const subjectData = { subject }; // Initialize an object for each subject

        examCategories.forEach((examCategory) => {
            // Iterate through each exam type (e.g., EXAM101, EXAM102)
            Object.keys(data[examCategory]).forEach((examType) => {
                const exam = data[examCategory][examType].find((item) => item.examCode.startsWith(subject));
                
                if (exam) {
                    // Convert mark to percentage
                    const [achieved, total] = exam.Mark.split('/').map(Number);
                    subjectData[examCategory] = subjectData[examCategory] || {}; // Ensure examCategory exists
                    subjectData[examCategory][examType] = ((achieved / total) * 100).toFixed(2); // Percentage with 2 decimals
                }
            });
        });

        return subjectData;
    });
};



const MyBarChart = ({ data }) => {
    if (!data) return <p>No data available</p>; // Handle missing data

    // Process the data
    const chartData = processData(data);
    console.log(chartData)
    // Get exam categories dynamically
    const examCategories = Object.keys(data); // Example: ["EXAM101", "EXAM102", "EXAM103"]

    // Predefined color palette
    const colorPalette = ["#33DEED", "#0077b6", "#00b4d8", "#90e0ef", "#caf0f8", "#4DE2EF"];

    return (
        <div style={{ width: "100%", height: "500px" }}>
            <ResponsiveContainer>
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {examCategories.map((examCategory, index) => (
                        <Bar
                            key={examCategory}
                            dataKey={examCategory}
                            fill={colorPalette[index % colorPalette.length]} // Cycle through colors
                            name={examCategory.replace("EXAM", "Exam ")} // Replace "EXAM101" with "Exam 101"
                        />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default MyBarChart;
