import React, { useState, useEffect} from "react";
import {
    Box,
    Button,
    TextField,
    Typography,
    InputLabel,
    Select,
    MenuItem,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";

export default function CreateStation() {
    //const [station, setStation] = useState("");
    const [name, setName] = useState("");
    const [location, setLocation] = useState("");
    const [region_code, setRegion_code] = useState("");
    const[regions, setRegions] = useState([])
    const navigate = useNavigate();


    const handleSubmit = async (e) => {
        e.preventDefault();

        
        const response = await fetch("/api/new-station", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                name: name,
                location: location,
                region_code: region_code
            }),
        });
        console.log("Status:", response.status);
        console.log("Response:", await response.text());
        navigate("/admin/stations")
        
    };

    useEffect(() => {
        async function loadRegions(requestOptions) {
            const response = await fetch('/api/regions')
            if (!response.ok) {
                setError_msg("Failed to connect to database")
            }
            else {
                setRegions(await response.json());
            }
        }
        loadRegions();
    }, []);

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                py: 4,
            }}
        >
            <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
                Create Station
            </Typography>


            <TextField
                label="Station Name"           
                onChange={(e) => setName(e.target.value)}
                required
                sx={{ width: 260 }}
            />

            <TextField
                label="Station Location"           
                onChange={(e) => setLocation(e.target.value)}
                required
                sx={{ width: 260 }}
            />

            <Select
                value={region_code}
                label="Region Select"
                required
                onChange={(e) => setRegion_code(e.target.value)}
            >
                {regions.map((c) => (
                    <MenuItem value={c.region_code}>
                        {c.region_code}
                    </MenuItem>
                ))}
            </Select>

            

            <Button type="submit" variant="contained" color="secondary">
                Create Station
            </Button>

            <Button variant="outlined" color="primary" component={Link} to="/admin/stations">
                Back
            </Button>
        </Box>
    );
}