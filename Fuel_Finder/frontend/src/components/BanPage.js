import React, { useState, useEffect } from "react";
import { useMatch, matchPath, useLocation } from "react-router-dom";
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import { Link } from "react-router-dom";
import InputLabel from "@mui/material/InputLabel";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import { useNavigate } from "react-router-dom";


export default function BanPage() {
    const bannable_user = useMatch("/admin/ban/:username").params.username;
    const[reason, setReason] = useState('');
    const[error_msg, setError_msg] = useState('');
    const[user, setUser] = useState([]);
    const navigate = useNavigate();

    async function handleBanButtonPressed() {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: user.username,
                reason: reason
            })
        };

        const response = await fetch('/api/ban', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            navigate(-1);
        }

    }
    
    useEffect(() => {
        async function loadUser() {
            const response = await fetch('/api/get-user?username=' + bannable_user)
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setUser(await response.json());
            }
        }
        loadUser();
    }, []);

    return (
        <Grid container direction={'column'} spacing={2} >
            <Grid item xs={12} align="center">
                <Typography component="h4" variant="h4">
                    Ban User?
                </Typography>
            </Grid>

            <Grid item xs={12} align="center">
                Username: {user.username}
            </Grid>
            <Grid item xs={12} align="center">
                join_date: {user.join_date}
            </Grid>
            <Grid item xs={12} align="center">
                region: {user.region_code}
            </Grid>

            <Grid item xs={12} align="center">
                <TextField 
                    id="reason_field" 
                    label="reason" 
                    type="text" 
                    onChange={(e) => setReason(e.target.value)}
                />
            </Grid>

        

            <Grid item xs={12} align="center">
                <Button color="primary" variant="contained" onClick={(e) => navigate(-1)}>
                    Cancel
                </Button>
                <Button color="Red" variant="contained" onClick={(e) => handleBanButtonPressed()}>
                    Ban
                </Button>
            </Grid>
            <Grid item xs={12} align="center">
                <p>{error_msg}</p>
            </Grid>
        </Grid>
    )
}