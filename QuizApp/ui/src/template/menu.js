import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';


const HomePage = () => {
  const navigate = useNavigate();

  const handleStudentClick = () => {
    navigate('/mcq');
  };

  const handleStaffClick = () => {
    navigate('/staff');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#f0f0f0',
      }}
    >
      <Typography variant="h4" gutterBottom>
        Welcome to the Portal
      </Typography>
      <Box sx={{ mt: 2 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleStudentClick}
          sx={{ margin: '10px' }}
        >
          Student
        </Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={handleStaffClick}
          sx={{ margin: '10px' }}
        >
          Staff
        </Button>
      </Box>
    </Box>
  );
};

export default HomePage;
