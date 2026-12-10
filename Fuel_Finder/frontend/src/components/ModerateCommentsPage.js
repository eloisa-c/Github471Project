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
import ListItemText from '@mui/material/ListItemText';



export default function ModerateCommentsPage() {
    const[allComments, setAllComments] = useState([]);
    const navigate = useNavigate();
    const[error_msg, setError_msg] = useState('');


    async function handleRemoveCommentButtonPressed(comment_id) {
        const requestOptions = {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                comment: comment_id,
            })
        };

        const response = await fetch('/api/moderate-comment', requestOptions);
        const data = await response.json();
        if (!response.ok) {
            setError_msg(data);
        }
        else {
            // on sucsess return to homepage
            loadComments()
        }

    }

    async function loadComments() {
        const response = await fetch('/api/all-comments')
        if (!response.ok) {
            setError_msg("Failed to connect to database")
        }
        else {
            setAllComments(await response.json());
        }
    }

    useEffect(() => {
            
            loadComments();
        }, []);

    return (
    <Grid container direction={'column'} spacing={2} >
        <Grid item xs={12} align="center">
            <Typography component="h4" variant="h4">
                Comments:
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