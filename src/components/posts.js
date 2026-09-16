import React, { useContext, useEffect, useState, useRef } from "react";
import axios from "axios";
import Showposts from "./showposts/showposts";
import { context } from "../contexts/postcont";
import { BiLoaderAlt } from "react-icons/bi";

export default function Posts() {
  let [page, setPage] = useState(1);
  let [loading, setLoading] = useState(false);
  let loadingRef = useRef(false);
  let url = "https://tarmeezacademy.com/api/v1";
  let { posts, setposts } = useContext(context);
  let { reload } = useContext(context);

  useEffect(() => {
    setLoading(true);
    loadingRef.current = true;

    axios.get(`${url}/posts?limit=13&page=${page}`).then((response) => {
      let res = response.data.data;
      setposts((prevPosts) => {
        if (page === 1) return res;
        const existingIds = new Set(prevPosts.map((p) => p.id));
        const filtered = res.filter((p) => !existingIds.has(p.id));
        return [...prevPosts, ...filtered];
      });
      setLoading(false);
      loadingRef.current = false;
    }).catch(() => {
      setLoading(false);
      loadingRef.current = false;
    });
  }, [page, reload]);

  useEffect(() => {
    function handleScroll() {
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight;

      if (
        scrollTop + windowHeight >= fullHeight - 1200 &&
        !loadingRef.current
      ) {
        loadingRef.current = true;
        setPage((prev) => prev + 1);
      }
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="feed-container">
      {posts.length > 0 ? (
        posts.map((p) => <Showposts key={p.id} res={p} />)
      ) : loading ? (
        <div className="skeleton-feed">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card">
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
              <div className="skeleton-media" />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-title">No posts found</div>
          <div className="empty-state-desc">
            Be the first to create a post and share your thoughts!
          </div>
        </div>
      )}

      {loading && posts.length > 0 && (
        <div className="feed-loading-more">
          <BiLoaderAlt className="spinner-icon" />
          <span>Loading more posts...</span>
        </div>
      )}
    </div>
  );
}
