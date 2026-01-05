import { useState } from "react";
import { auth, db, storage } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import "../styles/TweetForm.css";
import { TextField, Button, Box, CircularProgress } from "@mui/material";

const MAX_FILE_SIZE = 500 * 1024;

const TweetForm = () => {
  const [text, setText] = useState("");
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const user = auth.currentUser;

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const validImages = [];
    const previews = [];

    files.forEach((file) => {
      if (file.size <= MAX_FILE_SIZE) {
        validImages.push(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          previews.push(reader.result);
          setImagePreviews([...previews]);
        };
        reader.readAsDataURL(file);
      } else {
        setError("❌ Images must be less than 500KB.");
      }
    });

    setImages(validImages);
  };

  const uploadImages = async (files) => {
    const uploadedUrls = [];
    for (const file of files) {
      try {
        const storageRef = ref(storage, `tweets/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        const url = await new Promise((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress =
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
            },
            (error) => reject(error),
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            }
          );
        });

        uploadedUrls.push(url);
      } catch (error) {
        console.error("❌ Upload error:", error);
      }
    }

    return uploadedUrls;
  };

  const handleTweet = async () => {
    if (!user || text.trim() === "") {
      setError("❌ Tweet cannot be empty.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    let imageUrls = [];

    try {
      if (images.length > 0) {
        imageUrls = await uploadImages(images);
      }

      await addDoc(collection(db, "tweets"), {
        text,
        imageUrls,
        createdAt: serverTimestamp(),
        userId: user.uid,
        userName: user.displayName,
        userPhoto: user.photoURL,
      });
    } catch (err) {
      console.error("❌ Error posting tweet:", err);
      setError("❌ Failed to post tweet.");
    }

    setUploading(false);
    setText("");
    setImages([]);
    setImagePreviews([]);
    setUploadProgress(0);
  };

  return (
    <Box className="tweet-form">
      <TextField
        placeholder="What's happening?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        multiline
        fullWidth
        variant="outlined"
        className="tweet-input"
      />

      {/* Custom Upload Button */}
      <div className="tweet-image">
        <label htmlFor="file-upload" className="upload-label">
          📷 Upload Images
        </label>
        <input
          id="file-upload"
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          disabled={uploading}
        />
      </div>

      {/* Image Previews */}
      <Box className="image-preview-container">
        {imagePreviews.map((preview, i) => (
          <img
            key={i}
            src={preview}
            alt={`Preview ${i}`}
            className="preview-image"
          />
        ))}
      </Box>

      {uploading && (
        <p className="upload-progress">Uploading: {uploadProgress.toFixed(0)}%</p>
      )}
      {error && <p className="error-message">{error}</p>}

      <Button
        onClick={handleTweet}
        className="tweet-btn"
        disabled={uploading}
      >
        {uploading ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Tweet"}
      </Button>
    </Box>
  );
};

export default TweetForm;
