import React, { useState } from "react";
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import FormHelperText from "@mui/material/FormHelperText";
import FormControl from "@mui/material/FormControl";
import { Link } from "react-router-dom";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import { useNavigate } from "react-router-dom";

export default function LoginPage(props) {
    const[username, setUsername] = useState('');
    const[password, setPassword] = useState('');
    const[error_msg, setError_msg] = useState('');
    const navigate = useNavigate();


    async function handleLoginButtonPressed() {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password_hash: password
            })
        };

        const response = await fetch('/api/login', requestOptions)
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data)
        }
        else {
            navigate('/');
        }

    }

    return (
        <Grid container direction={'column'} spacing={2} >
            <Grid item xs={12} align="center">
                <Typography component="h4" variant="h4">
                    Login
                </Typography>
            </Grid>

            <Grid item xs={12} align="center">
                <TextField 
                    id="username_field" 
                    label="Username" 
                    type="username" 
                    autoComplete="current-password"
                    onChange={(e) => setUsername(e.target.value)}
                />
            </Grid>
            <Grid item xs={12} align="center">
                <TextField 
                    id="password_field" 
                    label="Password" 
                    type="password" 
                    autoComplete="current-password"
                    onChange={(e) => setPassword(e.target.value)}
                />
            </Grid>

            <Grid item xs={12} align="center">
                <Button color="secondary" variant="contained" onClick={handleLoginButtonPressed}>
                    Login
                </Button>
            </Grid>
            
            <Grid item xs={12} align="center">
                <Typography variant="body2">
                    Don't have an account? Sign up here:
                </Typography>
                <Box sx={{ mt: 1 }}>
                    <Button variant="outlined" color="secondary" component={Link} to="/acount-creation">
                        Sign Up
                    </Button>
                </Box>
            </Grid>

            {/* "Back to Homepage" button */}
            <Grid item xs={12} align="center">
                <Button variant="outlined" component={Link} to="/">
                    Back to Homepage
                </Button>
            </Grid>
            <Grid item xs={12} align="center">
                <p>{error_msg}</p>
            </Grid>
        </Grid>
    )
}
