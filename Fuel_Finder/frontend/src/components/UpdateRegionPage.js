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

export default function UpdateRegionPage() {
    //const [station, setStation] = useState("");
    const [name, setName] = useState("");
    const [location, setLocation] = useState("");
    const [region_code, setRegion_code] = useState("");
    const[regions, setRegions] = useState([])
    const navigate = useNavigate();


    const handleSubmit = async (e) => {
        e.preventDefault();

        
        const response = await fetch("/api/update-region", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                region_code: region_code
            }),
        });

        navigate("/")
        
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
                Change Region
            </Typography>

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
                Change Region
            </Button>

            <Button variant="outlined" color="primary" component={Link} to="/cars">
                Manage Vehicles
            </Button>

            <Button variant="outlined" color="primary" component={Link} to="/">
                Back
            </Button>

            
        </Box>
    );
}