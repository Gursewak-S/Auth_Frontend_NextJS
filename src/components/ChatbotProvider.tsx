"use client";

import React, { useState } from "react";
import Chatbot from "./Chatbot";

export default function ChatbotProvider() {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const toggleChatbot = () => {
    setIsChatbotOpen(!isChatbotOpen);
  };

  return (
    <Chatbot 
      isOpen={isChatbotOpen} 
      onToggle={toggleChatbot} 
    />
  );
}
