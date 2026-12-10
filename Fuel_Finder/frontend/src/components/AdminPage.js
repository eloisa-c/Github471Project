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
import List from "@mui/material/List";
import ListItem from '@mui/material/ListItem';
import Box from '@mui/material/Box';
import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';

export default function StationsPage() {
    const[allStations, setAllStations] = useState([]);
    const navigate = useNavigate();

    const[loggedIn, setLoggedIn] = useState(false);
    const[verified, setVerified] = useState(false);
    const[admin, setAdmin] = useState(false);
    const[error_msg, setError_msg] = useState('');

    useEffect(() => {
        async function getPerms() {
            const response = await fetch("/api/user-perms")
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                const data = await response.json()
                setLoggedIn(data.LoggedIn)
                setVerified(data.Verified)
                setAdmin(data.Admin)
            }
        }

        
        getPerms();
    }, []);

    return (
<Box
    sx={{
        minHeight: "50vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        py: 4,
    }}
>
    <Typography
        variant="h3"
        component="h1"
        sx={{ color:"secondary", fontWeight: "bold" }}
    >
        Admin Pannel
    </Typography>

    {admin && (
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 2 }}>
            <Button
                variant="contained"
                color="secondary"
                component={Link}
                to="/admin/users"
            >
                Manage Users
            </Button>
            <Button
                variant="contained"
                color="secondary"
                component={Link}
                to="/admin/comments"
            >
                Manage Comments
            </Button>
            <Button
                variant="contained"
                color="secondary"
                component={Link}
                to="/admin/reports"
            >
                Manage Reports
            </Button>
            <Button
                variant="contained"
                color="secondary"
                component={Link}
                to="/admin/stations"
            >
                Manage Stations
            </Button>
            <Button
                variant="contained"
                color="secondary"
                component={Link}
                to="/admin/regions"
            >
                Manage Regions
            </Button>
        </Box>
    )}
    <Button variant="outlined" color="primary" component={Link} to="/">
                            Back
                        </Button>
</Box>
)
}