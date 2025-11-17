require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

//Koneksi DB
const mongoURI = process.env.MONGO_URI;
mongoose
  .connect(mongoURI, {})
  .then(() => console.log("Database connected"))
  .catch((err) => console.error(err));

//Model
const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    body: {
      type: String,
      required: true,
    },
    is_published: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Post = mongoose.model("Post", postSchema);

app.get("/api/posts", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/posts:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ message: "Post tidak ditemukan" });

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/posts", async (req, res) => {
  try {
    const { title, body, is_published } = req.body;

    const post = await Post.create({
      title,
      body,
      is_published: is_published ?? true,
    });

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: "Server error <br>" + err });
  }
});

app.put("/api/posts/:id", async (req, res) => {
  try {
    const { title, body, is_published } = req.body;

    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ message: "Post tidak ditemukan" });

    post.title = title ?? post.title;
    post.body = body ?? post.body;
    if (typeof is_published !== "undefined") post.is_published = is_published;

    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/api/posts/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ message: "Post tidak ditemukan" });

    await post.deleteOne();

    res.json({ message: "Post dihapus" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server berjalan di port ${port}...`);
});
