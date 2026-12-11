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



export default function ManageRegionPage() {
    const[allCars, setAllCars] = useState([]);
    const[carModel, setCarModel] = useState('');
    const navigate = useNavigate();
    const[error_msg, setError_msg] = useState('');


    async function handleRemoveCommentButtonPressed(vehicle_model) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                vehicle_model: vehicle_model,
            })
        };

        const response = await fetch('/api/delete-vehicle', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            loadCars()
        }
    }

    async function handleNewButtonPressed(vehicle_model) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                vehicle_model: vehicle_model,
            })
        };

        const response = await fetch('/api/vehicle', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            loadCars()
            setCarModel("")
        }

    }

    async function loadCars() {
        const response = await fetch('/api/vehicle')
        if (!response.ok) {
            setError_msg("Failed to connect to database")
        }
        else {
            setAllCars(await response.json());
        }
    }

    useEffect(() => {
            
            loadCars();
        }, []);

    return (
        
    <Grid container direction={'column'} spacing={2} >
        <Grid item xs={12} align="center">
            <Typography component="h4" variant="h4">
                Cars:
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
            {allCars.map((c) => (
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
                        {c.vehicle_model}
                    </Typography>
                    <IconButton aria-label="delete" onClick={() => handleRemoveCommentButtonPressed(c.vehicle_model)}>
                        <DeleteIcon />
                    </IconButton>
                </Box>
            ))}
        </List>

        <Grid item xs={12} align="center">
        <TextField
                        label="Car Model"     
                        value={carModel}
                        onChange={(e) => setCarModel(e.target.value)}
                        required
                        sx={{ width: 260 }}
                    />
        </Grid>

        <Box sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                }}>
                        <Button variant="outlined" color="primary" component={Link} to="/manage-account">
                            Back
                        </Button>
                        <Button color="primary" variant="contained" onClick={(e) => handleNewButtonPressed(carModel)}>
                            Add Car
                        </Button>
                    </Box>
        <Grid item xs={12} align="center">
                <p>{error_msg}</p>
            </Grid>
            </Grid>

    )
}