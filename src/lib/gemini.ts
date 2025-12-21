const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyAO-omDbLrJpt9jkzFHSiHJ69KsB0G19ak";

if (!apiKey) {
  throw new Error("NEXT_PUBLIC_GEMINI_API_KEY is not defined");
}

console.log('🔑 Gemini API key loaded - Updated:', new Date().toISOString());

// Direct API call function with correct endpoint
const callGeminiAPI = async (prompt: string): Promise<string> => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;
  console.log('🔗 API URL being called:', url);
  console.log('📝 Model in use: gemini-2.5-flash-lite (FASTEST MODEL - OPTIMIZED FOR LOW LATENCY)');
  console.log('⏰ Timestamp:', new Date().toISOString());
  
  const requestBody = {
    contents: [{
      parts: [{
        text: prompt
      }]
    }],
    generationConfig: {
      temperature: 0.9,
      topK: 1,
      topP: 1,
      maxOutputTokens: 2048,
    },
    safetySettings: [
      {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      },
      {
        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE"
      }
    ]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
  }

  const data = await response.json();
  
  if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
    return data.candidates[0].content.parts[0].text;
  }
  
  throw new Error('Invalid response format from Gemini API');
};

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export class GeminiChatService {
  private chatHistory: ChatMessage[] = [];
  private useGeminiAPI = true; // Enable Gemini API with fallback

  async sendMessage(message: string): Promise<string> {
    try {
      // Add user message to history
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "user",
        content: message,
        timestamp: new Date(),
      };
      this.chatHistory.push(userMessage);

      let responseText: string;

      if (this.useGeminiAPI) {
        // Try Gemini API first
        responseText = await this.tryGeminiAPI(message);
      } else {
        // Use fallback responses
        responseText = this.getFallbackResponse(message);
      }

      // Add assistant response to history
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
      };
      this.chatHistory.push(assistantMessage);

      return responseText;
    } catch (error: unknown) {
      console.error("Chat service error:", error);
      return "I apologize, but I'm experiencing some technical difficulties. Please try again in a moment.";
    }
  }

  private async tryGeminiAPI(message: string): Promise<string> {
    try {
      console.log('🔄 Attempting Gemini API call...');
      
      const prompt = `You are a helpful AI assistant. Please respond to this message in a friendly and helpful way: ${message}`;
      
      const text = await callGeminiAPI(prompt);
      
      if (text && text.trim() !== '') {
        console.log('✅ Gemini API successful');
        return text;
      }
      
      throw new Error('Empty response from Gemini API');
      
    } catch (error: unknown) {
      console.log('❌ Gemini API failed:', error);
      console.log('⚠️ Using intelligent fallback response');
      return this.generateMockAIResponse(message);
    }
  }

  private generateMockAIResponse(message: string): string {
    const lowerMessage = message.toLowerCase().trim();
    
    // Handle greetings first
    if (lowerMessage === 'hi' || lowerMessage === 'hello' || lowerMessage === 'hey' || 
        lowerMessage.includes('hello') || lowerMessage.includes('hi there') || lowerMessage.includes('good morning') ||
        lowerMessage.includes('good afternoon') || lowerMessage.includes('good evening')) {
      const greetings = [
        "Hello! I'm your AI assistant. I can help you with any questions you have - from technology and programming to general knowledge. What would you like to know?",
        "Hi there! I'm here to assist you with information on any topic you're curious about. Feel free to ask me anything!",
        "Hey! Welcome! I can answer questions about programming, technology, science, or any other topic you're interested in. How can I help you today?",
        "Hello! I'm ready to help you learn about anything you'd like to know. What's on your mind?"
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }
    
    // Generate contextual responses based on the question
    if (lowerMessage.includes('python')) {
      return "Python is a high-level, interpreted programming language known for its simple and readable syntax. Created by Guido van Rossum and first released in 1991, Python emphasizes code readability and allows programmers to express concepts in fewer lines of code. It's widely used for web development, data analysis, artificial intelligence, scientific computing, and automation. Python's extensive standard library and large ecosystem of third-party packages make it versatile for many applications.";
    }
    
    if (lowerMessage.includes('javascript')) {
      return "JavaScript is a versatile, high-level programming language primarily used for web development. Originally created to make web pages interactive, it now runs on servers (Node.js), mobile apps, and desktop applications. JavaScript is dynamically typed, supports object-oriented and functional programming paradigms, and is essential for modern web development alongside HTML and CSS.";
    }
    
    if (lowerMessage.includes('ai') || lowerMessage.includes('artificial intelligence')) {
      return "Artificial Intelligence (AI) is a branch of computer science focused on creating systems that can perform tasks typically requiring human intelligence. This includes learning, reasoning, problem-solving, perception, and language understanding. AI applications range from virtual assistants and recommendation systems to autonomous vehicles and medical diagnosis tools. Modern AI often uses machine learning and neural networks to process data and make decisions.";
    }
    
    if (lowerMessage.includes('machine learning')) {
      return "Machine Learning is a subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed. It uses algorithms to analyze data, identify patterns, and make predictions or decisions. Common types include supervised learning (with labeled data), unsupervised learning (finding hidden patterns), and reinforcement learning (learning through trial and error).";
    }
    
    if (lowerMessage.includes('computer')) {
      return "A computer is an electronic device that processes data according to programmed instructions. It consists of hardware components like the CPU (processor), memory (RAM), storage, and input/output devices. Computers can perform calculations, store and retrieve information, run software applications, and connect to networks. They range from personal computers and smartphones to supercomputers and embedded systems.";
    }
    
    if (lowerMessage.includes('internet')) {
      return "The Internet is a global network of interconnected computers that communicate using standardized protocols (TCP/IP). It enables the sharing of information and resources worldwide through services like the World Wide Web, email, file transfer, and messaging. The Internet has revolutionized communication, commerce, education, and entertainment, connecting billions of people and devices globally.";
    }
    
    if (lowerMessage.includes('programming')) {
      return "Programming is the process of creating instructions for computers to follow, written in programming languages like Python, JavaScript, Java, or C++. It involves problem-solving, logical thinking, and translating human ideas into code that computers can execute. Programming is used to create software applications, websites, games, mobile apps, and systems that power our digital world.";
    }
    
    if (lowerMessage.includes('database')) {
      return "A database is an organized collection of structured information or data, typically stored electronically in a computer system. Databases are managed by Database Management Systems (DBMS) like MySQL, PostgreSQL, or MongoDB. They allow for efficient storage, retrieval, and manipulation of data, supporting applications from simple websites to complex enterprise systems.";
    }
    
    if (lowerMessage.includes('web development')) {
      return "Web development involves creating websites and web applications for the internet. It includes front-end development (user interface and experience using HTML, CSS, JavaScript), back-end development (server-side logic and databases), and full-stack development (both front-end and back-end). Modern web development uses frameworks like React, Angular, Node.js, and various tools for responsive, interactive web experiences.";
    }
    
    // For any other question, provide a helpful general response
    return `That's an interesting question about "${message}". While I can provide information on many topics, I'm particularly knowledgeable about technology, programming, and general concepts. Could you be more specific about what aspect you'd like to know more about? I'm here to help with detailed explanations and information.`;
  }

  private getFallbackResponse(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    // Greeting responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      const greetings = [
        "Hello! I'm your AI assistant. How can I help you today?",
        "Hi there! I'm here to assist you with any questions you might have.",
        "Hey! Welcome to our support chat. What can I help you with?",
        "Hello! I'm ready to help you with your questions about our system."
      ];
      return greetings[Math.floor(Math.random() * greetings.length)];
    }

    // General knowledge questions
    if (lowerMessage.includes('what is') || lowerMessage.includes('what are') || lowerMessage.includes('define')) {
      if (lowerMessage.includes('computer')) {
        return "A computer is an electronic device that processes data and performs calculations according to programmed instructions. It consists of hardware components like a processor, memory, and storage, along with software that tells it what to do. Computers can perform various tasks from simple calculations to complex operations like running websites and applications.";
      }
      if (lowerMessage.includes('internet')) {
        return "The internet is a global network of interconnected computers that communicate using standardized protocols. It allows people worldwide to share information, communicate, and access services like websites, email, and online applications.";
      }
      if (lowerMessage.includes('programming') || lowerMessage.includes('coding')) {
        return "Programming (or coding) is the process of creating instructions for computers to follow. Programmers write code using programming languages like JavaScript, Python, or Java to build software, websites, and applications.";
      }
      if (lowerMessage.includes('ai') || lowerMessage.includes('artificial intelligence')) {
        return "Artificial Intelligence (AI) refers to computer systems that can perform tasks that typically require human intelligence, such as understanding language, recognizing patterns, making decisions, and learning from experience.";
      }
      // Generic response for other "what is" questions
      return "That's a great question! While I can provide some general information, I specialize more in helping with our authentication system, user management, and technical support. For detailed explanations on specific topics, you might want to consult specialized resources or search engines.";
    }

    // How questions
    if (lowerMessage.includes('how to') || lowerMessage.includes('how do') || lowerMessage.includes('how can')) {
      return "I'd be happy to help you with how-to questions! If it's related to our system (like logging in, managing users, or using features), I can provide specific guidance. For general how-to questions, I can offer basic assistance, but you might also want to check online tutorials or documentation for detailed steps.";
    }

    // Why questions
    if (lowerMessage.includes('why') || lowerMessage.includes('reason')) {
      return "That's a thoughtful question! I can help explain concepts related to our authentication system, user management, and technical features. For broader topics, I can provide basic insights, though you might want to explore specialized resources for in-depth explanations.";
    }

    // Authentication/login related
    if (lowerMessage.includes('login') || lowerMessage.includes('sign in') || lowerMessage.includes('auth')) {
      return "I can help you with authentication issues! Our system supports both email/password login and Google OAuth. If you're having trouble logging in, please check your credentials or try the 'Forgot Password' option.";
    }

    // User management related
    if (lowerMessage.includes('user') || lowerMessage.includes('account') || lowerMessage.includes('profile')) {
      return "For user management, you can view and manage user accounts through the Users page. This includes viewing user details, authentication methods, and managing user data. Is there something specific you'd like to know about user management?";
    }

    // Password related
    if (lowerMessage.includes('password') || lowerMessage.includes('reset')) {
      return "For password issues, you can use the 'Forgot Password' feature on the login page. This will send a reset link to your registered email address. Make sure to check your spam folder if you don't see the email.";
    }

    // Pagination related
    if (lowerMessage.includes('pagination') || lowerMessage.includes('page')) {
      return "Our system supports multiple pagination types: Infinite Scroll, Cursor Pagination, and Tabs. You can switch between these modes using the pagination selector. Each method has its own benefits for different use cases.";
    }

    // Help/support
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return "I'm here to help! I can assist you with questions about authentication, user management, pagination, and general system features. I can also answer basic general knowledge questions. Feel free to ask me anything!";
    }

    // Error/problem related
    if (lowerMessage.includes('error') || lowerMessage.includes('problem') || lowerMessage.includes('issue')) {
      return "I'm sorry you're experiencing an issue. Can you provide more details about the specific error or problem you're encountering? This will help me give you a more targeted solution.";
    }

    // Thank you
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return "You're welcome! I'm glad I could help. If you have any other questions, feel free to ask anytime.";
    }

    // Goodbye
    if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye') || lowerMessage.includes('see you')) {
      return "Goodbye! Have a great day, and don't hesitate to reach out if you need any assistance in the future.";
    }

    // Math questions
    if (lowerMessage.match(/\d+\s*[\+\-\*\/]\s*\d+/) || lowerMessage.includes('calculate') || lowerMessage.includes('math')) {
      return "I can help with basic math concepts! For complex calculations, I'd recommend using a calculator or math software. If you have questions about mathematical concepts related to programming or our system, I'm happy to help explain those.";
    }

    // Default responses for unrecognized queries
    const defaultResponses = [
      "That's an interesting question! I can help with both system-related topics (authentication, user management, features) and general questions. Could you be more specific about what you'd like to know?",
      "I'd be happy to help you with that! I can assist with our system features as well as provide general information on various topics. What would you like to learn about?",
      "Thanks for your question! I can provide information about our authentication system, user management features, and also answer general knowledge questions. What specific topic interests you?",
      "I'm here to assist you! I can help with system-related questions and general topics too. Could you tell me more about what you're curious about?"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }

  getChatHistory(): ChatMessage[] {
    return this.chatHistory;
  }

  clearHistory(): void {
    this.chatHistory = [];
  }
}

export const geminiChatService = new GeminiChatService();
