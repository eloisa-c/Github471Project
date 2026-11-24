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
            navigate('/');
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
        <Box sx={{ flexGrow: 1, maxWidth: 752 }}>
        <List sx={{
            width: '100%',
            bgcolor: 'background.paper',
            position: 'relative',
            overflow: 'auto',
            maxHeight: 700, // TODO FIGURE OUT HOW TO SIZE THIS BETTER <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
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
        <Grid item xs={12} align="center">
                <p>{error_msg}</p>
            </Grid>
        </Box>
    )
}