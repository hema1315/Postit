import React from "react";
import "./comments.css";
import { Link } from "react-router-dom";
import placeholder from "../../Portrait_Placeholder.png";

export default function Comments({ comments }) {
  if (!comments || !comments.id) return null;

  const author = comments.author || {};
  const hasAvatar =
    author.profile_image &&
    typeof author.profile_image === "string" &&
    author.profile_image.length > 5;

  return (
    <div className="comment-card">
      <Link to={`/profile/${author.id || ""}`} className="link comment-avatar-link">
        <img
          className="comment-avatar"
          src={hasAvatar ? author.profile_image : placeholder}
          alt={author.username || "User"}
          onError={(e) => {
            e.target.src = placeholder;
          }}
        />
      </Link>
      <div className="comment-bubble">
        <div className="comment-bubble-header">
          <Link to={`/profile/${author.id || ""}`} className="link comment-author-name">
            {author.name || author.username || "User"}
          </Link>
          <span className="comment-username">@{author.username}</span>
        </div>
        <p className="comment-body">{comments.body}</p>
      </div>
    </div>
  );
}
