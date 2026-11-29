import React, { useState } from "react";
import {
    Box,
    Button,
    TextField,
    Typography,
} from "@mui/material";
import { Link, useMatch} from "react-router-dom";

export default function CreateComment() {
    //const [station, setStation] = useState("");
    const [content, setContent] = useState("");
    const [message, setMessage] = useState("");
    const station_id = useMatch("verified/comment-creation/:station_id").params.station_id;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch("/api/new-comment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    station: station_id,
                    content: content,
                }),
            });

            if (response.status === 200) {
                setMessage("Comment submitted successfully!");
                setContent("");
            } else if (response.status === 404) {
                setMessage("Station not found.");
            } else if (response.status === 403) {
                setMessage("Invalid comment input or user lacks verified permissions.");
            } else {
                setMessage("Error submitting comment.");
            }
        } catch (err) {
            setMessage("Network error while submitting comment.");
        }
    };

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
                Create Comment
            </Typography>

            {/* <TextField
                label="Station ID"
                type="number"
                value={station}
                onChange={(e) => setStation(e.target.value)}
                required
                sx={{ width: 260 }}
            /> */}

            <TextField
                label="Comment"
                multiline
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                sx={{ width: 260 }}
            />

            <Button type="submit" variant="contained" color="secondary">
                Submit Comment
            </Button>

            <Button variant="outlined" color="primary" component={Link} to="/">
                Back to Homepage
            </Button>

            {message && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    {message}
                </Typography>
            )}
        </Box>
    );
}