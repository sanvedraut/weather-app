import React from "react";
import style from "./app.module.css";
import Weather   from "./Weather.jsx";
const App = () => {
    return (
        <div className={style.container}>
            <h1 className={style.title}>Weather App</h1>
            <Weather/>
        </div>
    );
};
export default App;