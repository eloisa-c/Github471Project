import React, { Component } from "react";
import SubmitPage from './SubmitPage';
import LoginPage from './LoginPage';
import AcountCreationPage from './AcountCreationPage';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    Navigate,
} from "react-router-dom";

export default class HomePage extends Component {
    constructor(props) {
        super(props);
    }

    render () {
        return <Router>
            <Routes>
                <Route exact path='/' element={
                            <Box
                                sx={{
                                    minHeight: "100vh",
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 2,
                                }}
                            >
                                <div>Temp Home Page</div>
                                <Button
                                    variant="contained"
                                    component={Link}
                                    to="/login"
                                >
                                    Login
                                </Button>
                            </Box>
                        }></Route>
                <Route path='/submit' Component={SubmitPage}></Route>
                <Route path='/login' Component={LoginPage}> </Route>
                <Route path='/acount-creation' Component={AcountCreationPage}> </Route>
            </Routes>
        </Router>

    }
}


