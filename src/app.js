import React, { useState, useEffect } from "react";
import "./app.css";
import Posts from "./components/posts";
import { Switch, Route } from "react-router-dom";
import Comment from "./components/post";
import Profile from "./components/profile/profile";
import { context } from "./contexts/postcont";
import { Isdark } from "./contexts/isdark";
import Nav from "./components/navbar/nav";
import Addbutton from "./components/addButton/addButton";
import ScrollToTop from "./components/ScrollToTop";

export default function App() {
  let [posts, setposts] = useState([]);
  let [reload, setreload] = useState(false);
  let [isdark, setisdark] = useState(() => {
    const saved = localStorage.getItem("theme");
    return saved || "#f0ecff";
  });

  useEffect(() => {
    const isDarkTheme = isdark === "#121212" || isdark === "dark";
    if (isDarkTheme) {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, [isdark]);

  return (
    <Isdark.Provider value={{ isdark, setisdark }}>
      <context.Provider value={{ posts, setposts, reload, setreload }}>
        <div className="app-layout">
          <ScrollToTop />
          <Nav />
          <Addbutton />
          <main className="main-content">
            <Switch>
              <Route exact path="/" component={Posts} />
              <Route path="/post/:id" component={Comment} />
              <Route path="/profile/:id" component={Profile} />
            </Switch>
          </main>
        </div>
      </context.Provider>
    </Isdark.Provider>
  );
}
