// models/Tweet.ts
import mongoose from "mongoose";

const CommentSchema = new mongoose.Schema(
  {
    author: { type: String, required: true },
    authorId: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const TweetSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    imageUrl: { type: String, default: "" },
    tags: { type: [String], default: ["general"] },
    author: { type: String, default: "Anonymous" },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    likedBy: { type: [String], default: [] },
    comments: { type: [CommentSchema], default: [] },
    reactions: {
      likes: { type: Number, default: 0 },
      dislikes: { type: Number, default: 0 },
    },
    views: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const Tweet = mongoose.models.Tweet ?? mongoose.model("Tweet", TweetSchema);
