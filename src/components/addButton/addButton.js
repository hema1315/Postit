import React, { useState, useContext } from "react";
import { context } from "../../contexts/postcont";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import axios from "axios";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { styled } from "@mui/material/styles";
import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import { useLocation } from "react-router-dom";
import { FaPlus, FaTimes, FaCheckCircle } from "react-icons/fa";
import "./addButton.css";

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

export default function Addbutton() {
  const location = useLocation();

  const isPostPage = location.pathname.startsWith("/post/");
  const isProfile = location.pathname.startsWith("/profile/");

  let url = "https://tarmeezacademy.com/api/v1";
  let { reload, setreload } = useContext(context);
  const [open, setOpen] = useState(false);
  let [message, setmessage] = useState("");
  let [color, setcolor] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  let [inputadd, setinputadd] = useState({
    title: "",
    body: "",
    image: null,
  });
  let [previewUrl, setPreviewUrl] = useState("");
  let [isSubmitting, setIsSubmitting] = useState(false);

  function handleClose() {
    setOpen(false);
    setPreviewUrl("");
    setinputadd({ title: "", body: "", image: null });
  }

  function triggerAlert(msg, severity) {
    setmessage(msg);
    setcolor(severity);
    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
    }, 3500);
  }

  function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file) {
      setinputadd({ ...inputadd, image: file });
      setPreviewUrl(URL.createObjectURL(file));
    }
  }

  function handleRemoveImage() {
    setinputadd({ ...inputadd, image: null });
    setPreviewUrl("");
  }

  function handleaddbtn() {
    if (!inputadd.body.trim() && !inputadd.title.trim()) {
      triggerAlert("Please enter a title or post content", "error");
      return;
    }

    setIsSubmitting(true);
    let formData = new FormData();
    formData.append("title", inputadd.title.trim());
    formData.append("body", inputadd.body.trim());
    if (inputadd.image) {
      formData.append("image", inputadd.image);
    }

    axios
      .post(`${url}/posts`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.token}`,
        },
      })
      .then(() => {
        setIsSubmitting(false);
        setinputadd({ title: "", body: "", image: null });
        setPreviewUrl("");
        setOpen(false);
        setreload(!reload);
        triggerAlert("Post published successfully", "success");
      })
      .catch((error) => {
        setIsSubmitting(false);
        let err = "Failed to create post";
        if (error.response?.data?.errors) {
          err = Object.values(error.response.data.errors).flat().join(" - ");
        } else if (error.response?.data?.message) {
          err = typeof error.response.data.message === "string"
            ? error.response.data.message
            : "Failed to publish post";
        }
        triggerAlert(err, "error");
      });
  }

  return (
    <>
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
        fullWidth={true}
        maxWidth="sm"
      >
        <DialogTitle>Create Post</DialogTitle>
        <DialogContent className="dialog-content">
          <TextField
            fullWidth
            label="Title"
            variant="filled"
            value={inputadd.title}
            onChange={(e) => {
              setinputadd({ ...inputadd, title: e.target.value });
            }}
            className="dialog-textfield"
          />
          <TextField
            fullWidth
            value={inputadd.body}
            label="What's on your mind?"
            multiline
            rows={4}
            variant="filled"
            onChange={(e) => {
              setinputadd({ ...inputadd, body: e.target.value });
            }}
            className="dialog-textfield"
          />

          {previewUrl && (
            <div className="add-post-preview-container">
              <img src={previewUrl} alt="Preview" className="add-post-preview-img" />
              <button
                type="button"
                className="add-post-remove-img"
                onClick={handleRemoveImage}
                title="Remove image"
              >
                <FaTimes />
              </button>
            </div>
          )}

          <Button
            fullWidth
            component="label"
            variant="outlined"
            className="dialog-upload-btn"
          >
            {inputadd.image ? (
              <>
                <FaCheckCircle style={{ color: "var(--success)" }} />
                <span>{inputadd.image.name}</span>
              </>
            ) : (
              <>
                <CloudUploadIcon />
                <span>Attach Image (optional)</span>
              </>
            )}
            <VisuallyHiddenInput
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
            />
          </Button>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} className="dialog-btn-cancel">
            Cancel
          </Button>
          <Button
            onClick={handleaddbtn}
            className="dialog-btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Posting..." : "Post"}
          </Button>
        </DialogActions>
      </Dialog>

      {localStorage.token && !isPostPage && !isProfile ? (
        <button
          className="fab"
          onClick={() => setOpen(true)}
          title="Create Post"
          aria-label="Create Post"
        >
          <FaPlus />
          <span>New Post</span>
        </button>
      ) : null}
    </>
  );
}
