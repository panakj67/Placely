import mongoose from "mongoose";

const mentorConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, default: "New chat" }
  },
  { timestamps: true }
);

export const MentorConversation = mongoose.model("MentorConversation", mentorConversationSchema);
