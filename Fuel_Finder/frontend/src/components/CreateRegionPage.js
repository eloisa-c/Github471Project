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

export default function CreateRegionPage() {
    //const [station, setStation] = useState("");
    const [region_code, setRegion_code] = useState("");
    const navigate = useNavigate();


    const handleSubmit = async (e) => {
        e.preventDefault();

        
        const response = await fetch("/api/regions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                region_code: region_code,
            }),
        });

        navigate("/admin/regions")
        
    };

 

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
                minHeight: "10vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                py: 4,
            }}
        >
            <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
                Create Region
            </Typography>


            <TextField
                label="Region Code"           
                onChange={(e) => setRegion_code(e.target.value)}
                required
                sx={{ width: 260 }}
            />



            <Button type="submit" variant="contained" color="secondary">
                Create Region
            </Button>

            <Button variant="outlined" color="primary" component={Link} to="/admin/regions">
                Back
            </Button>
        </Box>
    );
}