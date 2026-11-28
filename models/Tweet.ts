// models/Tweet.ts
import mongoose from "mongoose";

const TweetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    tags: {
      type: [String],
      default: ["general"],
    },
    // Store the username and ID of the logged-in user who posted this tweet
    author: {
      type: String,
      default: "Anonymous",
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Array of user IDs who liked this tweet (prevents duplicate likes)
    likedBy: {
      type: [String],
      default: [],
    },
    reactions: {
      likes: { type: Number, default: 0 },
      dislikes: { type: Number, default: 0 },
    },
    views: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

export const Tweet =
  mongoose.models.Tweet ?? mongoose.model("Tweet", TweetSchema);
