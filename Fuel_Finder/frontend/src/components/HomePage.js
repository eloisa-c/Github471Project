import React, { Component } from "react";
import SubmitPage from './SubmitPage';
import LoginPage from './LoginPage';
import AcountCreationPage from './AcountCreationPage';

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
                <Route exact path='/' element='Temp Home Page'></Route>
                <Route path='/submit' Component={SubmitPage}></Route>
                <Route path='/login' Component={LoginPage}> </Route>
                <Route path='/acount-creation' Component={AcountCreationPage}> </Route>
            </Routes>
        </Router>
    }
}
