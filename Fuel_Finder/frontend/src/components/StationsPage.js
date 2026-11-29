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


    
    
    useEffect(() => {
        async function loadStations() {
            const response = await fetch('/api/stations-in-region')
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setAllStations(await response.json());
            }
        }
        loadStations();
    }, []);

    return (
        <List sx={{
            width: '100%',
            bgcolor: 'background.paper',
            position: 'relative',
            overflow: 'auto',
            maxHeight: 700, // TODO FIGURE OUT HOW TO SIZE THIS BETTER <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
            '& ul': { padding: 0 },
        }}>
            {allStations.map((c, index) => (
                <Box component="section" sx={{ p: 2, border: '1px solid grey' }}>
                <ListItem key={c.name}
                secondaryAction={
                    <Box>
                    
                    <IconButton edge="end" aria-label="delete" onClick={() => navigate("/admin/ban/" + c.username)}>
                        <DeleteIcon />
                    </IconButton>
                    </Box>}
                    
                >
                    {c.name}
                    
                </ListItem>
                </Box>
            ))}
        </List>
    )
}