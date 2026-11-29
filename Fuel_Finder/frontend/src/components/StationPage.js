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
import { useMatch, matchPath, useLocation } from "react-router-dom";



export default function StationPage() {
    const[station, setStation] = useState("");
    const[allComments, setAllComments] = useState([]);
    const station_id = useMatch("/station/:station_id").params.station_id;


    
    
    useEffect(() => {
        async function loadComments() {
            const response = await fetch('/api/station-comments?station_id=' + station_id)
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setAllComments(await response.json());
            }
        }

        async function loadStation() {
            const response = await fetch('/api/get-station?station_id=' + station_id)
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setStation(await response.json());
            }
        }
        loadStation();
        loadComments();
    }, []);

    return (
        <Grid container direction={'column'} spacing={2} >
            <Grid item xs={12} align="center">
                {station.name}
            </Grid>
            <Grid item xs={12} align="center">
                {station.location}
            </Grid>
            <Grid item xs={12} align="center"> 
                Prices here at some point
            </Grid>
            <Grid item xs={12} align="center"> 
                Map Here
            </Grid>

            <Grid item xs={12} align="center">
                Comments:
                <Button color="primary" variant="contained" onClick={(e) => navigate(-1)}>
                    New Comment
                </Button>
            </Grid>

            <Grid item xs={12} align="center"> 
                <List sx={{
                    width: '100%',
                    bgcolor: 'background.paper',
                    position: 'relative',
                    overflow: 'auto',
                    maxHeight: 700, // TODO FIGURE OUT HOW TO SIZE THIS BETTER <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
                    '& ul': { padding: 0 },
                }}>
                    {allComments.map((c) => (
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
                                {c.content}
                            </Typography>
                            <IconButton aria-label="delete" onClick={() => handleRemoveCommentButtonPressed(c.comment_id)}>
                                <DeleteIcon />
                            </IconButton>
                        </Box>
                    ))}
                </List>
            </Grid>

        
        </Grid>
    )
}