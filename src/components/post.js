import React, { useState, useContext, useEffect } from "react";
import Showposts from "./showposts/showposts";
import { context } from "../contexts/postcont";
import { useParams, useHistory, Link } from "react-router-dom";
import axios from "axios";
import Comments from "./comments/comments";
import Alert from "@mui/material/Alert";
import { FiArrowLeft, FiSend, FiMessageSquare } from "react-icons/fi";
import placeholder from "../Portrait_Placeholder.png";

export default function Comment() {
  let url = "https://tarmeezacademy.com/api/v1";
  let history = useHistory();
  let [commentinput, setcommentinput] = useState("");
  let { id } = useParams();
  let [message, setmessage] = useState("");
  let [color, setcolor] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  let { posts, setposts, reload, setreload } = useContext(context);
  let [loading, setLoading] = useState(true);
  let [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${url}/posts/${id}`)
      .then((response) => {
        let res = response.data.data;
        setposts([res]);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [reload, id]);

  function triggerAlert(msg, severity) {
    setmessage(msg);
    setcolor(severity);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3500);
  }

  function addcomment() {
    if (!commentinput.trim()) return;

    setIsSending(true);
    axios
      .post(
        `${url}/posts/${id}/comments`,
        {
          body: commentinput,
        },
        {
          headers: {
            authorization: `Bearer ${localStorage.token}`,
          },
        },
      )
      .then(() => {
        setIsSending(false);
        setreload(!reload);
        setcommentinput("");
        triggerAlert("Comment added successfully", "success");
      })
      .catch((error) => {
        setIsSending(false);
        let err = error.response?.data?.message || "Failed to add comment";
        triggerAlert(err, "error");
      });
  }

  const currentPost =
    posts && posts.length > 0 && posts[0].id == id ? posts[0] : null;
  const commentsList = currentPost?.comments || [];
  const loggedInUser = localStorage.user ? JSON.parse(localStorage.user) : null;

  return (
    <div className="post-detail-page">
      {showAlert && (
        <div className="custom-toast-container">
          <Alert variant="filled" className="alert" severity={color}>
            {message}
          </Alert>
        </div>
      )}

      <div className="feed-container">
        <div className="detail-top-nav">
          <button
            className="back-btn"
            onClick={() => history.push("/")}
            title="Back to Feed"
          >
            <FiArrowLeft />
            <span>Back to Feed</span>
          </button>
        </div>

        {currentPost ? (
          <Showposts key={currentPost.id} res={currentPost} />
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
        ) : null}

        <div className="comments-section">
          <div className="comments-header">
            <div className="comments-header-title">
              <FiMessageSquare />
              <h3>Discussion</h3>
              <span className="comments-badge">{commentsList.length}</span>
            </div>
          </div>

          {localStorage.token ? (
            <div className="comment-input-card">
              <img
                src={loggedInUser?.profile_image || placeholder}
                className="comment-input-avatar"
                alt="Me"
                onError={(e) => {
                  e.target.src = placeholder;
                }}
              />
              <div className="comment-input-wrapper">
                <input
                  type="text"
                  value={commentinput}
                  onChange={(e) => setcommentinput(e.target.value)}
                  placeholder="Add to the discussion..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      addcomment();
                    }
                  }}
                />
                <button
                  className="comment-send-btn"
                  onClick={addcomment}
                  disabled={!commentinput.trim() || isSending}
                  title="Send Comment"
                >
                  <FiSend />
                  <span>Comment</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="comment-login-prompt">
              <p>Sign in to share your thoughts</p>
            </div>
          )}

          <div className="comments-list">
            {commentsList.length > 0 ? (
              commentsList.map((c) => <Comments comments={c} key={c.id} />)
            ) : (
              <div className="comments-empty">
                <p>No comments yet. Be the first to share what you think!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
