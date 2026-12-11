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
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

function calcDistance(lat1, lon1, lat2, lon2){
    const earthRadius = 6371;
    const toRadians = (degrees) => degrees * (Math.PI / 180);
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return earthRadius * c;
}


export default function StationsPage() {
    const[allStations, setAllStations] = useState([]);
    const navigate = useNavigate();

    const[loggedIn, setLoggedIn] = useState(false);
    const[verified, setVerified] = useState(false);
    const[admin, setAdmin] = useState(false);
    const[error_msg, setError_msg] = useState('');
<<<<<<< HEAD
    const[user_location, setUserlocation] = useState("");
    const [userCoordinates, setUserCoordinates] = useState(null);
    const [locationError, setLocationError] = useState("");
=======
    const [lowestRegularStation, setLowestRegularStation] = useState(null);
>>>>>>> 70d94d0bf22c53ac0c6a13211426f2cd5b6bac73
    

    async function handleLocationSubmit() {
        if (!user_location.trim()) {
            setLocationError("Please enter a location.");
            return;
        }

        setLocationError("");

        try {
            const response = await fetch('/api/geocode-location', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    location: user_location
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setLocationError(data.error || "Could not find location.");
                setUserCoordinates(null);
                return;
            }

            setUserCoordinates({
                latitude: data.latitude,
                longitude: data.longitude
            });

        } catch (error) {
            setLocationError("Failed to connect to the server.");
            setUserCoordinates(null);
        }
    }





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

        async function loadLowestRegular() {
            // Replace with the exact URL path you added to api/urls.py
            const response = await fetch('/api/stations/lowest-regular/');
            if (!response.ok) {
                setError_msg("Failed to connect to database");
            } else {
                const data = await response.json();
                setLowestRegularStation(data);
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
        loadLowestRegular();
    }, []);

    return (
        <Grid container direction={'column'} spacing={2} >
            
            {/* Top Bar: Recommended Station (Top Left) + Auth Buttons (Top Right) */}
            <Grid item xs={12}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: 2,
                        px: 2,
                        pt: 1,
                    }}
                >
                    <Card
                        variant="outlined"
                        sx={{
                            minWidth: 260,
                            maxWidth: 360,
                            borderColor: "success.main",
                            backgroundColor: "#f1f8e9",
                            cursor: lowestRegularStation?.station_id ? "pointer" : "default",
                        }}
                        onClick={() => {
                            if (lowestRegularStation?.station_id) {
                                navigate(`/station/${lowestRegularStation.station_id}`);
                            }
                        }}
                    >
                        <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                                Reccomended station based on price:
                            </Typography>

                            {lowestRegularStation ? (
                                <>
                                    <Typography variant="body1" sx={{ fontWeight: 600, mt: 0.5 }}>
                                        {lowestRegularStation.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Regular gas: ${Number(lowestRegularStation.price).toFixed(2)}
                                    </Typography>
                                </>
                            ) : (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    No regular gas price available
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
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
            
            <Grid item xs={12} align="center">
                <Box
                    sx={{
                        width: "50%",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                    }}>
                <TextField
                    label="Your location"
                    value={user_location}
                    onChange={(e) => setUserlocation(e.target.value)}
                    placeholder="Enter city or postal code"
                    fullWidth
                />
                </Box>
                <Button
                    variant="contained"
                    onClick={handleLocationSubmit}
                >
                    Find distances
                </Button>
                {locationError && (
                    <Typography color="error">
                        {locationError}
                    </Typography>
                )}
                {userCoordinates && (
                    <Typography color="success.main">
                        Location found: {userCoordinates.latitude}, {userCoordinates.longitude}
                    </Typography>
                )}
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
                         
                        {allStations.map((c, index) => {

                            
                            let distance = null;

                            if (
                                userCoordinates &&
                                c.latitude != null &&
                                c.longitude != null
                            ) {
                                distance = calcDistance(
                                    userCoordinates.latitude,
                                    userCoordinates.longitude,
                                    Number(c.latitude),
                                    Number(c.longitude)
                                );
                            }

                            
                            return (
                                <Box
                                    key={c.station_id ?? c.name ?? index}
                                    component="section"
                                    sx={{
                                        p: 2,
                                        border: '1px solid grey',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.15s ease',
                                        '&:hover': {
                                            backgroundColor: '#e8f5e9',
                                        },
                                    }}
                                    onClick={(e) => navigate("/station/" + c.station_id)}
                                >
                                    <ListItem
                                        secondaryAction={
                                            <Box>
                                            </Box>
                                        }
                                    >
                                        
                                        <Box>
                                            <Typography variant="h6" sx={{ fontWeight: "300" }}>
                                                {c.name}
                                            </Typography>

                                            
                                            {distance !== null && (
                                                <Typography variant="body2" color="text.secondary">
                                                    {distance.toFixed(2)} km away
                                                </Typography>
                                            )}
                                        </Box>
                                    </ListItem>
                                </Box>
                            );

                        })} 

                    </List>
                </Box>
            </Grid>
        </Grid>
    )
}