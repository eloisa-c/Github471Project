import React, { useState } from "react";
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { Link, useNavigate } from "react-router-dom";

const FUEL_TYPES = [
    { value: "REGULAR", label: "Regular" },
    { value: "PREMIUM_GAS", label: "Premium" },
    { value: "DIESEL", label: "Diesel" },
    { value: "EV_STATION", label: "EV Station" },
];

export default function CreateReport() {
    const [stationId, setStationId] = useState('');
    const [fuelType, setFuelType] = useState('REGULAR');
    const [pricePaid, setPricePaid] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    async function handleCreateReportPressed() {
        setErrorMsg('');

        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                station: stationId,
                fuel_type: fuelType,
                price_paid: pricePaid,
            }),
        };

        // Replace '/api/submit-report' with the exact URL in api/urls.py for SubmitReportView
        const response = await fetch('/api/submit-report', requestOptions);

        if (response.status === 201) {
            navigate('/');
            return;
        }

        if (response.status === 404 && !stationId) {
            setErrorMsg("You must be logged in as a verified user to submit a report.");
            return;
        }

        if (response.status === 404) {
            setErrorMsg("Station not found or user lacks verified permissions.");
            return;
        }

        if (response.status === 400) {
            setErrorMsg("Invalid report data. Please check your fuel type, price, and station ID.");
            return;
        }

        const text = await response.text();
        setErrorMsg(text || `Error submitting report (status ${response.status}).`);
    }

    return (
        <Grid container direction="column" spacing={2}>
            <Grid item xs={12} align="center">
                <Typography component="h4" variant="h4">
                    Create Report
                </Typography>
            </Grid>

            <Grid item xs={12} align="center">
                <TextField
                    id="station_field"
                    label="Station ID"
                    type="number"
                    value={stationId}
                    onChange={(e) => setStationId(e.target.value)}
                />
            </Grid>

            <Grid item xs={12} align="center">
                <TextField
                    id="fuel_type_field"
                    select
                    label="Fuel Type"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    sx={{ minWidth: 210 }}
                >
                    {FUEL_TYPES.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </TextField>
            </Grid>

            <Grid item xs={12} align="center">
                <TextField
                    id="price_paid_field"
                    label="Price Paid"
                    type="number"
                    inputProps={{ step: "0.01" }}
                    value={pricePaid}
                    onChange={(e) => setPricePaid(e.target.value)}
                />
            </Grid>

            <Grid item xs={12} align="center">
                <Button
                    color="secondary"
                    variant="contained"
                    onClick={handleCreateReportPressed}
                >
                    Submit Report
                </Button>
            </Grid>

            <Grid item xs={12} align="center">
                <Button variant="outlined" component={Link} to="/">
                    Back to Homepage
                </Button>
            </Grid>

            <Grid item xs={12} align="center">
                <p>{errorMsg}</p>
            </Grid>
        </Grid>
    );
}