import React, { Component } from "react";
import ReactDOM from "react-dom/client"; 
import HomePage from "./HomePage";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { green, blue } from "@mui/material/colors";

const theme = createTheme({
  palette: {
    primary: {
      main: green[600],
    },
    secondary: {
      main: blue[600], // or "#1976d2"
    },
  },
});

export default class App extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      <ThemeProvider theme={theme}>
        <HomePage />
      </ThemeProvider>
    )
  }
}



const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);