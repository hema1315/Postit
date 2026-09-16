import React, { useEffect, useState, useContext } from "react";
import { useParams, useHistory } from "react-router-dom";
import "./profile.css";
import axios from "axios";
import Showposts from "../showposts/showposts";
import { context } from "../../contexts/postcont";
import placeholder from "../../Portrait_Placeholder.png";
import { FiArrowLeft, FiFileText, FiMessageSquare } from "react-icons/fi";

export default function Profile() {
  let url = "https://tarmeezacademy.com/api/v1";
  let history = useHistory();
  let { id } = useParams();
  let { posts, setposts, reload } = useContext(context);
  let [loading, setLoading] = useState(true);
  let [profile, setprofile] = useState({
    username: "",
    name: "",
    posts: 0,
    comments: 0,
    image: "",
  });

  useEffect(() => {
    setLoading(true);
    axios.get(`${url}/users/${id}`).then((response) => {
      let res = response.data.data;
      setprofile({
        username: res.username || "",
        name: res.name || res.username || "User",
        posts: res.posts_count || 0,
        comments: res.comments_count || 0,
        image: res.profile_image || "",
      });
    }).catch(() => {});

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id, reload]);

  useEffect(() => {
    axios.get(`${url}/users/${id}/posts`).then((response) => {
      let res = response.data.data || [];
      res.reverse();
      setposts(res);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [id, reload]);

  const hasAvatar =
    profile.image &&
    typeof profile.image === "string" &&
    profile.image.length > 5;

  return (
    <div className="profile-page-container">
      <div className="feed-container">
        <div className="profile-top-nav">
          <button
            className="back-btn"
            onClick={() => history.push("/")}
            title="Back to Feed"
          >
            <FiArrowLeft />
            <span>Back to Feed</span>
          </button>
        </div>

        <div className="profile-card">
          <div className="profile-banner" />
          <div className="profile-body">
            <div className="profile-avatar-container">
              <img
                className="profile-avatar"
                src={hasAvatar ? profile.image : placeholder}
                alt={profile.username || "Profile"}
                onError={(e) => {
                  e.target.src = placeholder;
                }}
              />
            </div>

            <div className="profile-info">
              <h2 className="profile-name">{profile.name}</h2>
              <p className="profile-username">@{profile.username}</p>

              <div className="profile-stats">
                <div className="profile-stat-box">
                  <div className="stat-icon-wrap stat-posts">
                    <FiFileText />
                  </div>
                  <div className="stat-content">
                    <span className="profile-stat-value">{profile.posts}</span>
                    <span className="profile-stat-label">Posts</span>
                  </div>
                </div>

                <div className="profile-stat-box">
                  <div className="stat-icon-wrap stat-comments">
                    <FiMessageSquare />
                  </div>
                  <div className="stat-content">
                    <span className="profile-stat-value">{profile.comments}</span>
                    <span className="profile-stat-label">Comments</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-posts-header">
          <h3>Posts by {profile.name}</h3>
          <span className="posts-count-badge">{posts.length}</span>
        </div>

        {posts && posts.length > 0 ? (
          posts.map((p) => <Showposts key={p.id} res={p} />)
        ) : loading ? (
          <div className="skeleton-card">
            <div className="skeleton-header">
              <div className="skeleton-avatar" />
              <div className="skeleton-meta">
                <div className="skeleton-line short" />
                <div className="skeleton-line xshort" />
              </div>
            </div>
            <div className="skeleton-body">
              <div className="skeleton-line" />
              <div className="skeleton-line medium" />
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-title">No posts yet</div>
            <div className="empty-state-desc">
              This user hasn't published any posts yet.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
