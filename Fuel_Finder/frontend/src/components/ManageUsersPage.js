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



export default function ManageUsersPage(props) {
    const[allUsers, setAllUsers] = useState([]);
    const navigate = useNavigate();
    const[error_msg, setError_msg] = useState('');

    async function handleAdminButtonPressed(username, index) {
        const temp_val = Math.floor(Math.random() * 10000)
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                salary: temp_val
            })
        };

        const response = await fetch('/api/promote-admin', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            loadUsers();
        }

    }

    async function handleVerifyButtonPressed(username) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username
            })
        };

        const response = await fetch('/api/promote-verified', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            loadUsers();
        }

    }

    async function loadUsers() {
        const response = await fetch('/api/users')
        if (!response.ok) {
            setError_msg("Failed to connect to database")
        }
        else {
            setAllUsers(await response.json());
        }
    }

    useEffect(() => {
            
            loadUsers();
        }, []);

    return (
    <Grid container direction={'column'} spacing={2} >
        <Grid item xs={12} align="center">
            <Typography component="h4" variant="h4">
                Users:
            </Typography>
        </Grid>

        <List sx={{
            width: '100%',
            maxWidth: 752,
            mx: 'auto',                  
            bgcolor: 'background.paper',
            overflow: 'auto',
            maxHeight: '70vh',           
            '& ul': { padding: 0 },
        }}>
            {allUsers.map((c, index) => (
                <Box component="section" sx={{ p: 2, border: '1px solid grey' }}>
                <ListItem key={c.username}
                secondaryAction={
                    <Box>
                    <Button variant="text" disabled={c.admin} onClick={() => handleAdminButtonPressed(c.username, index)}>Admin</Button>
                    <Button variant="text" disabled={c.verified} onClick={() => handleVerifyButtonPressed(c.username)}>Verify</Button>
                    <IconButton edge="end" aria-label="delete" onClick={() => navigate("/admin/ban/" + c.username)}>
                        <DeleteIcon />
                    </IconButton>
                    </Box>}
                    
                >
                    {c.username}
                    
                </ListItem>
                </Box>
            ))}
        </List>
        <Box sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
        }}>
                <Button variant="outlined" color="primary" component={Link} to="/admin">
                    Back
                </Button>
            </Box>
        <Grid item xs={12} align="center">
            <p>{error_msg}</p>
        </Grid>
    </Grid>
    )
}