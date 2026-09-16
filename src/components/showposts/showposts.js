import React, { useState, useContext } from "react";
import "./showposts.css";
import axios from "axios";
import Button from "@mui/material/Button";
import { context } from "../../contexts/postcont";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { styled } from "@mui/material/styles";
import { Link, useHistory } from "react-router-dom";
import Alert from "@mui/material/Alert";
import placeholder from "../../Portrait_Placeholder.png";
import { FaRegEdit, FaRegTrashAlt, FaRegComment, FaCheckCircle } from "react-icons/fa";
import { FiShare2 } from "react-icons/fi";

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

function formatPostDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const now = new Date();
    const diffSec = Math.floor((now - d) / 1000);
    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  } catch (e) {
    return dateStr;
  }
}

export default function Showposts({ id, res }) {
  let history = useHistory();
  let [message, setmessage] = useState("");
  let [color, setcolor] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  let { reload, setreload } = useContext(context);
  const [open, setOpen] = useState(false);
  let [inputedit, setinputedit] = useState({
    title: res.title || "",
    body: res.body || "",
    image: null,
  });
  let [isUpdating, setIsUpdating] = useState(false);
  let url = "https://tarmeezacademy.com/api/v1";

  let response = {
    title: res.title || "",
    body: res.body || "",
    username: res.author?.username || "user",
    name: res.author?.name || res.author?.username || "User",
    imagepost: res.image,
    countcomment: res.comments_count || 0,
    timeCreate: res.created_at,
    profileImage: res.author?.profile_image,
  };

  function triggerAlert(msg, severity) {
    setmessage(msg);
    setcolor(severity);
    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
    }, 3500);
  }

  function handledelete() {
    if (!window.confirm("Delete this post?")) return;

    axios
      .delete(`${url}/posts/${res.id}`, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.token}`,
        },
      })
      .then(() => {
        triggerAlert("Post deleted successfully", "success");
        setreload(!reload);
        setTimeout(() => {
          history.push("/");
        }, 300);
      })
      .catch((error) => {
        let err = "Failed to delete post";
        if (error.response?.data?.message) {
          err = typeof error.response.data.message === "string"
            ? error.response.data.message
            : "Failed to delete post";
        }
        triggerAlert(err, "error");
      });
  }

  function handleClose() {
    setOpen(false);
  }

  function handleedit() {
    setinputedit({
      title: res.title || "",
      body: res.body || "",
      image: null,
    });
    setOpen(true);
  }

  async function handlesureedit() {
    setIsUpdating(true);
    let formData = new FormData();
    formData.append("title", inputedit.title.trim());
    formData.append("body", inputedit.body.trim());
    formData.append("_method", "put");

    let imageFile = inputedit.image;
    if (imageFile instanceof File) {
      formData.append("image", imageFile);
    }

    axios
      .post(`${url}/posts/${res.id}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.token}` },
      })
      .then(() => {
        setIsUpdating(false);
        triggerAlert("Post updated successfully", "success");
        setOpen(false);
        setreload(!reload);
      })
      .catch((error) => {
        setIsUpdating(false);
        let err = "Failed to update post";
        if (error.response?.data?.message) {
          err = typeof error.response.data.message === "string"
            ? error.response.data.message
            : "Failed to update post";
        }
        triggerAlert(err, "error");
      });
  }

  function handleShare(e) {
    e.preventDefault();
    e.stopPropagation();
    const postUrl = `${window.location.origin}/post/${res.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(postUrl);
      triggerAlert("Link copied to clipboard", "success");
    } else {
      triggerAlert(postUrl, "info");
    }
  }

  const hasValidImage =
    response.imagepost &&
    typeof response.imagepost === "string" &&
    response.imagepost.length > 5 &&
    (response.imagepost.endsWith(".jpg") ||
      response.imagepost.endsWith(".jpeg") ||
      response.imagepost.endsWith(".png") ||
      response.imagepost.endsWith(".webp") ||
      response.imagepost.startsWith("http"));

  const hasAvatar =
    response.profileImage &&
    typeof response.profileImage === "string" &&
    response.profileImage.length > 5 &&
    (response.profileImage.endsWith(".jpg") ||
      response.profileImage.endsWith(".jpeg") ||
      response.profileImage.endsWith(".png") ||
      response.profileImage.endsWith(".webp") ||
      response.profileImage.startsWith("http"));

  const isOwner =
    localStorage.user &&
    JSON.parse(localStorage.user).username === response.username;

  return (
    <div className="post-wrapper">
      {showAlert && (
        <div className="custom-toast-container">
          <Alert variant="filled" className="alert" severity={color}>
            {message}
          </Alert>
        </div>
      )}

      <Dialog
        open={open}
        onClose={handleClose}
        classes={{ paper: "dialog-paper" }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Post</DialogTitle>
        <DialogContent className="dialog-content">
          <TextField
            fullWidth
            label="Title"
            variant="filled"
            value={inputedit.title}
            onChange={(e) =>
              setinputedit({ ...inputedit, title: e.target.value })
            }
            className="dialog-textfield"
          />
          <TextField
            fullWidth
            value={inputedit.body}
            label="Content"
            rows={4}
            variant="filled"
            multiline
            onChange={(e) =>
              setinputedit({ ...inputedit, body: e.target.value })
            }
            className="dialog-textfield"
          />

          {hasValidImage && !inputedit.image && (
            <div className="post-edit-preview-box">
              <span className="post-edit-preview-label">Current Image</span>
              <img src={res.image} alt="Current post media" className="post-edit-preview" />
            </div>
          )}

          {inputedit.image && (
            <div className="post-edit-preview-box">
              <span className="post-edit-preview-label">New Image Preview</span>
              <img
                src={URL.createObjectURL(inputedit.image)}
                alt="New post media"
                className="post-edit-preview"
              />
            </div>
          )}

          <Button
            fullWidth
            component="label"
            variant="outlined"
            className="dialog-upload-btn"
          >
            {inputedit.image ? (
              <>
                <FaCheckCircle style={{ color: "var(--success)" }} />
                <span>{inputedit.image.name}</span>
              </>
            ) : (
              <>
                <CloudUploadIcon />
                <span>Change Image (optional)</span>
              </>
            )}
            <VisuallyHiddenInput
              type="file"
              accept="image/*"
              onChange={(event) =>
                setinputedit({ ...inputedit, image: event.target.files[0] })
              }
            />
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} className="dialog-btn-cancel">
            Cancel
          </Button>
          <Button
            onClick={handlesureedit}
            className="dialog-btn-submit"
            disabled={isUpdating}
          >
            {isUpdating ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <div className="feed-container">
        <article className="post-card">
          <header className="post-card-header">
            <Link
              to={`/profile/${res.author?.id || ""}`}
              className="link post-author"
            >
              <div className="post-avatar-wrap">
                <img
                  src={hasAvatar ? response.profileImage : placeholder}
                  className="post-avatar"
                  alt={response.username}
                  onError={(e) => {
                    e.target.src = placeholder;
                  }}
                />
              </div>
              <div className="post-author-meta">
                <span className="post-author-name">{response.name}</span>
                <span className="post-author-handle">
                  @{response.username}
                  <span className="meta-dot">•</span>
                  <time className="post-time">{formatPostDate(response.timeCreate)}</time>
                </span>
              </div>
            </Link>

            {isOwner && (
              <div className="post-actions-owner">
                <button
                  className="icon-btn"
                  onClick={handleedit}
                  title="Edit post"
                  aria-label="Edit post"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="icon-btn icon-btn-danger"
                  onClick={handledelete}
                  title="Delete post"
                  aria-label="Delete post"
                >
                  <FaRegTrashAlt />
                </button>
              </div>
            )}
          </header>

          <Link
            to={`/post/${res.id}`}
            className="link post-body-link"
          >
            <div className="post-content">
              {response.title && <h3 className="post-title">{response.title}</h3>}
              {response.body && <p className="post-text">{response.body}</p>}
            </div>

            {hasValidImage && (
              <div className="post-image-wrap">
                <img
                  src={response.imagepost}
                  className="post-image"
                  alt={response.title || "Post media"}
                  loading="lazy"
                />
              </div>
            )}
          </Link>

          <footer className="post-card-footer">
            <div className="post-actions-left">
              <Link
                to={`/post/${res.id}`}
                className="post-action-btn"
                title="View discussion"
              >
                <FaRegComment />
                <span>{response.countcomment}</span>
              </Link>

              <button
                className="post-action-btn"
                onClick={handleShare}
                title="Share post"
              >
                <FiShare2 />
                <span>Share</span>
              </button>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
