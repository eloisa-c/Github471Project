import React, { Component } from "react";
import SubmitPage from './SubmitPage';
import LoginPage from './LoginPage';
import BanPage from './BanPage';
import AcountCreationPage from './AcountCreationPage';
import CreateReport from './CreateReport';
import CreateComment from './CreateComment';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import ManageUsersPage from './ManageUsersPage';
import OverseeReportsPage from "./OverseeReportsPage";
import ModerateCommentsPage from "./ModerateCommentsPage";
import StationsPage from "./StationsPage"
import StationPage from "./StationPage"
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
        this.state = {
            isVerified: false,
        };
    }

    componentDidMount() {
        fetch("/api/verified-status", {
            credentials: "include",
        })
            .then((res) => (res.ok ? res.json() : { verified: false }))
            .then((data) => {
                this.setState({ isVerified: Boolean(data.verified) });
            })
            .catch(() => {
                this.setState({ isVerified: false });
            });
    }

    render () {
        const { isVerified } = this.state;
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
                                    gap: 4,
                                    py: 4,
                                }}
                            >
                                <Typography
                                    variant="h3"
                                    component="h1"
                                    sx={{ color:"secondary", fontWeight: "bold" }}
                                >
                                    FuelFinder Home
                                </Typography>

                                {isVerified && (
                                    <Box sx={{ display: "flex", gap: 2 }}>
                                        <Button
                                            variant="contained"
                                            color="secondary"
                                            component={Link}
                                            to="/verified/report-creation"
                                        >
                                            Create Report
                                        </Button>
                                        <Button
                                            variant="contained"
                                            color="secondary"
                                            component={Link}
                                            to="/verified/comment-creation"
                                        >
                                            Create Comment
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        }></Route>
                <Route path='/submit' Component={SubmitPage}></Route>
                <Route path='/login' Component={LoginPage}> </Route>
                <Route path='/acount-creation' Component={AcountCreationPage}> </Route>
                <Route path='/stations' Component={StationsPage}> </Route>
                <Route path='/station/:station_id' Component={StationPage}> </Route>


                <Route path='/admin/users' Component={ManageUsersPage}> </Route>
                <Route path='/admin/ban/:username' Component={BanPage}> </Route>

                <Route path='/admin/reports' Component={OverseeReportsPage}> </Route>
                <Route path='/admin/comments' Component={ModerateCommentsPage}> </Route>

                <Route path='/verified/report-creation/:station_id' Component={CreateReport} />
                <Route path='/verified/comment-creation/:station_id' Component={CreateComment} />
            </Routes>
        </Router>

    }
}


