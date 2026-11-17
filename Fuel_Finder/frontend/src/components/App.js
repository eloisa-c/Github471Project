import React, { Component } from "react";
import ReactDOM from "react-dom/client"; 

export default class App extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    return <h1>Testing React</h1>;
  }
}



const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);