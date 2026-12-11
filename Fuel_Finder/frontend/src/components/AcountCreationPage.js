import React, { useState, useEffect } from "react";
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

export default function LoginPage(props) {
    const[username, setUsername] = useState('');
    const[password, setPassword] = useState('');
    const[selected_region, setSelectedRegion] = useState("")
    const[regions, setRegions] = useState([])
    const[error_msg, setError_msg] = useState('');
    const navigate = useNavigate();


    async function handleCreateButtonPressed() {
        //Create post request to send to Django backend
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password_hash: password,
                region_code: selected_region
            })
        };

        //Send request to Django backend
        const response = await fetch('/api/new-user', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on success return to homepage
            navigate('/');
        }

    }

    useEffect(() => {
        async function loadRegions(requestOptions) {
            const response = await fetch('/api/regions')
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setRegions(await response.json());
            }
        }
        loadRegions();
    }, []);

   

    return (
        <Grid container direction={'column'} spacing={2} >
            <Grid item xs={12} align="center">
                <Typography component="h4" variant="h4">
                    Acount Creation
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
                <InputLabel>Region Select</InputLabel>
                <Select
                    labelId="region-select"
                    id="region-select"
                    value={selected_region}
                    label="Region Select"
                    onChange={(e) => setSelectedRegion(e.target.value)}
                >
                    {regions.map((c) => (
                        <MenuItem value={c.region_code}>
                            {c.region_code}
                        </MenuItem>
                    ))}
                </Select>
            </Grid>

            <Grid item xs={12} align="center">
                <Button color="primary" variant="contained" onClick={(e) => navigate("/login")}>
                    Cancel
                </Button>
                <Button color="secondary" variant="contained" onClick={handleCreateButtonPressed}>
                    Create
                </Button>
            </Grid>
            <Grid item xs={12} align="center">
                <p>{error_msg}</p>
            </Grid>
        </Grid>
    )
}
