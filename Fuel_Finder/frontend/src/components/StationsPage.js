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
    


    async function handleLogout() {
            const response = await fetch('/api/logout')
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setLoggedIn(false)
                setVerified(false)
                setAdmin(false)
            }
        }

    
    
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
        loadStations();
    }, []);

    return (
        <Grid container direction={'column'} spacing={2} >
            {/* Login Button */}
            <Grid item xs={12} align="right"> 
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 1.5,
                        px: 2,
                        pt: 1,
                    }}
                >

                {admin && <Button color="secondary" variant="contained" align="left" onClick={(e) => navigate("/admin")}>
                    Admin Pannel
                </Button>}

                {loggedIn && <Button color="primary" variant="contained" onClick={() => navigate("/manage-account")}>
                    Account
                </Button>}

                {!loggedIn && <Button color="secondary" variant="contained" onClick={(e) => navigate("/login")}>
                    Login
                </Button>}

                {loggedIn && <Button color="primary" variant="contained" onClick={() => handleLogout()}>
                    Logout
                </Button>}

                </Box>

                
            </Grid>

            {/* Title */}
            <Grid item xs={12} align="center">
                <Box
                sx={{
                    minHeight: "10vh",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    py: 4,
                }}
                >
                    <Box
                        component="img"
                        src="/static/FF.drawio.png"
                        alt="FuelFinder icon"
                        sx={{ width: 50, height: 50 }}
                    />
                    <Typography
                        variant="h3"
                        component="h1"
                        sx={{ color:"secondary", fontWeight: "bold" }}
                    >
                        FuelFinder
                    </Typography>
                </Box>
            </Grid>
            
            {/* Station Container*/}
            <Grid item xs={12} align="center"> 
                <Box
                    sx={{
                        minHeight: "10vh",
                        maxWidth: "50%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                    }}> 
                    <List sx={{
                        width: '100%',
                        bgcolor: 'background.paper',
                        position: 'relative',
                        overflow: 'auto',
                        maxHeight: 700, // TODO FIGURE OUT HOW TO SIZE THIS BETTER <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
                        '& ul': { padding: 0 },
                    }}>
                        {allStations.map((c, index) => (
                            <Box
                            key={c.station_id ?? c.name ?? index}
                            component="section"
                            sx={{p: 2,
                                border: '1px solid grey',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease',
                                '&:hover': {
                                    backgroundColor: '#e8f5e9',
                                },
                            }}
                            onClick={(e) => navigate("/station/"+c.station_id)}>
                            <ListItem key={c.name}
                            secondaryAction={
                                <Box>
                                </Box>}
                                
                            >
                                <Typography variant="h6" sx={{ fontWeight: "300" }}>
                                    {c.name}
                                </Typography>
                            </ListItem>
                            </Box>
                        ))}
                    </List>
                </Box>
            </Grid>
        </Grid>
    )
}