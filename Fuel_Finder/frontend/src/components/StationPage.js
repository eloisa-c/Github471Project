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
import { useRef } from "react";
import {
    Map as MapLibreMap,
    Marker,
    setWorkerUrl
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './StationPage.css';


setWorkerUrl(
    new URL(
        "maplibre-gl/dist/maplibre-gl-worker.mjs",
        import.meta.url
    ).toString()
);

//comment to force update
export default function StationPage() {
    const[perms, setPerms] = useState("");
    const[station, setStation] = useState("");
    const[allComments, setAllComments] = useState([]);
    const station_id = useMatch("/station/:station_id").params.station_id;
    const navigate = useNavigate();
    const[error_msg, setError_msg] = useState('');

    

    const[diesel, setDiesel] = useState("");
    const[regular, setRegular] = useState("");
    const[EV, setEV] = useState("");
    const[Premium, setPremium] = useState("");

    const mapContainer = useRef(null);
    const map = useRef(null);

    
    
    useEffect(() => {
        

        
        async function loadFuelPrices(){
            const response = await fetch('/api/fuel-prices?station_id=' + station_id)
            if (!response.ok){
                setError_msg("Failed to load prices.")
            }
            else {
                const data = await response.json();

                setRegular(data.prices.regular);
                setPremium(data.prices.premium);
                setDiesel(data.prices.diesel);
                setEV(data.prices.ev);
            }
        }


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

        async function getPerms() {
            const response = await fetch("/api/user-perms")
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setPerms(await response.json());
            }
        }

        
        getPerms();
        loadStation();
        loadComments();
        loadFuelPrices();
    }, []);



    useEffect(() => {
    if (
        station.latitude == null ||
        station.longitude == null ||
        !mapContainer.current ||
        map.current
    ) {
        return;
    }

    const latitude = Number(station.latitude);
    const longitude = Number(station.longitude);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
    ) {
        return;
    }

    map.current = new MapLibreMap({
        container: mapContainer.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [longitude, latitude],
        zoom: 16
    });

    map.current.once("load", () => {
        const markerElement = document.createElement("div");

        markerElement.style.width = "40px";
        markerElement.style.height = "40px";
        markerElement.style.backgroundColor = "red";
        markerElement.style.border = "4px solid white";
        markerElement.style.borderRadius = "50%";
        markerElement.style.boxShadow = "0 0 8px black";

        const marker = new Marker({
            color: "#e53935",
            anchor: "bottom"
        })
            .setLngLat([longitude, latitude])
            .addTo(map.current);

        marker.getElement().style.position = "absolute";
        marker.getElement().style.top = "0";
        marker.getElement().style.left = "0";
        marker.getElement().style.zIndex = "99999";

    });

    return () => {
        map.current?.remove();
        map.current = null;
    };
}, [station]);

    return (
        <Grid container direction={'column'} spacing={2} >
            <Grid item xs={12} align="left" sx={{ px: 2, pt: 2 }}>
                <Button variant="outlined" color="primary" component={Link} to="/">
                    Back
                </Button>
            </Grid>
            <Grid item xs={12} align="center">
                
                <Typography variant="h3">
                    {station.name}
                </Typography>
            </Grid>
            <Grid item xs={12} align="center">
                {station.location}
            </Grid>
            <Grid item xs={12} align="center"> 
                <Typography variant="h5">
                    Fuel Prices
                </Typography>
                <Typography>
                    Regular: {regular ? `$${regular.price}` : "Unavailable"}
                </Typography>
                <Typography>
                    Premium: {Premium ? `$${Premium.price}` : "Unavailable"}
                </Typography>
                <Typography>
                    Diesel: {diesel ? `$${diesel.price}` : "Unavailable"}
                </Typography>
                <Typography>
                    EV: {EV ? `$${EV.price}` : "Unavailable"}
                </Typography>
            </Grid>

            <Grid item xs={12} align="center"> 
                <Box
                    ref={mapContainer}
                    sx={{
                        width: "100%",
                        height: 400,
                        borderRadius: 2,
                        overflow: "hidden",
                        position: "relative"
                    }}
                />
            </Grid>

            {/* Verified Only */}
            {perms.Verified && <Grid item xs={12} align="center">
                <Box
                    sx={{
                        
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1,
                    }}
                >
                    <Button color="primary" variant="contained" onClick={(e) => navigate("/verified/report-creation/" + station_id)}>
                        Create Report
                    </Button>

                    <Button color="primary" variant="contained" onClick={(e) => navigate("/verified/comment-creation/" + station_id)}>
                        New Comment
                    </Button>
                </Box>
            </Grid>}

            <Grid item xs={12} align="center">
                Comments:
            </Grid>

            <Grid item xs={12} align="left"> 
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

            {error_msg}
        </Grid>
        
    )
}