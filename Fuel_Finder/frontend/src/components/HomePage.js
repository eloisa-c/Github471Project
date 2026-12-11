import React, { Component } from "react";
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
import AdminPage from "./AdminPage"
import ManageStation from "./ManageStation";
import CreateStation from "./CreateStation";
import ManageRegionPage from "./ManageRegionPage";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    Navigate,
} from "react-router-dom";
import CreateRegionPage from "./CreateRegionPage";
import UpdateRegionPage from "./UpdateRegionPage";
import ManageVehicles from "./ManageVehicles"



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
                <Route exact path='/'  Component={StationsPage}></Route>
                <Route path='/login' Component={LoginPage}> </Route>
                <Route path='/account-creation' Component={AcountCreationPage}> </Route>
                <Route path='/manage-account' Component={UpdateRegionPage}> </Route>
                <Route path='/cars' Component={ManageVehicles}> </Route>

                <Route path='/stations' Component={StationsPage}> </Route>
                <Route path='/station/:station_id' Component={StationPage}> </Route>

                <Route path='/admin' Component={AdminPage}> </Route>
                <Route path='/admin/users' Component={ManageUsersPage}> </Route>
                <Route path='/admin/ban/:username' Component={BanPage}> </Route>

                <Route path='/admin/reports' Component={OverseeReportsPage}> </Route>
                <Route path='/admin/comments' Component={ModerateCommentsPage}> </Route>
                <Route path='/admin/new-station' Component={CreateStation}> </Route>
                <Route path='/admin/stations' Component={ManageStation}> </Route>
                <Route path='/admin/regions' Component={ManageRegionPage}> </Route>
                <Route path='/admin/new-region' Component={CreateRegionPage}> </Route>

                <Route path='/verified/report-creation/:station_id' Component={CreateReport} />
                <Route path='/verified/comment-creation/:station_id' Component={CreateComment} />
            </Routes>
        </Router>

    }
}


