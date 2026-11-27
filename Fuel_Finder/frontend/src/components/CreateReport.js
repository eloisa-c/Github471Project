import React, { useState } from "react";
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import { Link, useNavigate } from "react-router-dom";

export default function CreateReportPage() {
    const [stationName, setStationName] = useState('');
    const [fuelPrice, setFuelPrice] = useState('');
    const [notes, setNotes] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    async function handleCreateReportPressed() {
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                station_name: stationName,
                fuel_price: fuelPrice,
                notes: notes,
            }),
        };

        const response = await fetch('/api/new-report', requestOptions);
        const data = await response.json();

        if (!response.ok) {
            setErrorMsg(typeof data === 'string' ? data : JSON.stringify(data));
        } else {
            navigate('/');
        }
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
                    id="station_name_field"
                    label="Station Name"
                    value={stationName}
                    onChange={(e) => setStationName(e.target.value)}
                />
            </Grid>

            <Grid item xs={12} align="center">
                <TextField
                    id="fuel_price_field"
                    label="Fuel Price"
                    type="number"
                    inputProps={{ step: "0.1" }}
                    value={fuelPrice}
                    onChange={(e) => setFuelPrice(e.target.value)}
                />
            </Grid>

            <Grid item xs={12} align="center">
                <TextField
                    id="notes_field"
                    label="Notes / Details"
                    multiline
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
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