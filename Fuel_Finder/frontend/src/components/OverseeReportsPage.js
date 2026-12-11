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



export default function OverseeReportsPage() {
    const[allReports, setAllReports] = useState([]);
    const navigate = useNavigate();
    const[error_msg, setError_msg] = useState('');


    async function handleRemoveReportButtonPressed(report_no) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                report_no: report_no
            })
        };

        const response = await fetch('/api/remove-report', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            loadReports()
        }

    }

    async function loadReports() {
        const response = await fetch('/api/reports')
        if (!response.ok) {
            setError_msg("Failed to connect to database")
        }
        else {
            setAllReports(await response.json());
        }
    }

    useEffect(() => {
            
            loadReports();
        }, []);

    return (
    <Grid container direction={'column'} spacing={2} >
        <Grid item xs={12} align="center">
            <Typography component="h4" variant="h4">
                Reports:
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
            {allReports.map((c, index) => (
                <Box component="section" sx={{ p: 2, border: '1px solid grey' }}>
                <ListItem key={c.username}
                secondaryAction={
                    <Box>
                    <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveReportButtonPressed(c.report_no)}>
                        <DeleteIcon />
                    </IconButton>
                    </Box>}
                >
                    Report_id: {c.report_no} | {c.fuel_type} ${c.price_paid} at Station:[{c.station}]  Submitted by: {c.username} on {c.time_of_report}
                
                </ListItem>
                </Box>
            ))}
        </List>
        <Box sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
        }}>
                <Button variant="outlined" color="primary" component={Link} to="/admin">
                    Back
                </Button>
            </Box>
        <Grid item xs={12} align="center">
            <p>{error_msg}</p>
        </Grid>
    </Grid>
    )
}