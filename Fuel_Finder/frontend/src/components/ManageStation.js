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
import ListItemText from '@mui/material/ListItemText';



export default function ManageStation() {
    const[allStations, setAllStations] = useState([]);
    const navigate = useNavigate();
    const[error_msg, setError_msg] = useState('');


    async function handleRemoveCommentButtonPressed(station_id) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                station_id: station_id,
            })
        };

        const response = await fetch('/api/delete-station', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            loadStations()
        }

    }

    async function loadStations() {
        const response = await fetch('/api/stations')
        if (!response.ok) {
            setError_msg("Failed to connect to database")
        }
        else {
            setAllStations(await response.json());
        }
    }

    useEffect(() => {
            
            loadStations();
        }, []);

    return (
        <Box sx={{ flexGrow: 1, maxWidth: 752 }}>
            <Grid container direction={'column'} spacing={2} >
                <Grid item xs={12} align="center">
                    <Typography component="h4" variant="h4">
                        Stations:
                    </Typography>
                </Grid>
            
        <List sx={{
            width: '100%',
            bgcolor: 'background.paper',
            position: 'relative',
            overflow: 'auto',
            maxHeight: 700, // TODO FIGURE OUT HOW TO SIZE THIS BETTER <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
            '& ul': { padding: 0 },
        }}>
            {allStations.map((c) => (
                <Box
                    key={c.comment_id}
                    component="section"
                    sx={{
                        p: 2,
                        border: '1px solid grey',
                        display: 'flex',
                        alignItems: 'flex-start',  
                        gap: 2,
                    }}
                >
                    <Typography
                        variant="body1"
                        sx={{
                            flex: 1,                  
                            minWidth: 0,               
                            whiteSpace: 'pre-wrap',     
                            overflowWrap: 'anywhere',   
                        }}
                    >
                        {c.name}, {c.location}, {c.region_code}, {c.station_id}
                    </Typography>
                    <IconButton aria-label="delete" onClick={() => handleRemoveCommentButtonPressed(c.station_id)}>
                        <DeleteIcon />
                    </IconButton>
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
                        <Button color="primary" variant="contained" onClick={(e) => navigate("/admin/new-station")}>
                            Create Station
                        </Button>
                    </Box>
        <Grid item xs={12} align="center">
                <p>{error_msg}</p>
            </Grid>
            </Grid>
        </Box>
    )
}