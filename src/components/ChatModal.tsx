@@ .. @@
 import React, { useState, useEffect, useRef } from 'react';
-import { Send, X, Paperclip, Smile } from 'lucide-react';
+import { Send, X, Paperclip, Smile, Globe, Volume2 } from 'lucide-react';
+import { useChat } from '../hooks/useChat';
 
 interface ChatModalProps {
   isOpen: boolean;
   onClose: () => void;
   currentUser: any;
   otherUser: any;
+  bookingId?: string;
 }
 
-export function ChatModal({ isOpen, onClose, currentUser, otherUser }: ChatModalProps) {
+export function ChatModal({ isOpen, onClose, currentUser, otherUser, bookingId }: ChatModalProps) {
+  const { messages, sendMessage, markAsRead, getUnreadCount } = useChat(
+    currentUser?.id,
+    otherUser?.id,
+    bookingId
+  );
   const [message, setMessage] = useState('');
+  const [showTranslation, setShowTranslation] = useState(false);
   const messagesEndRef = useRef<HTMLDivElement>(null);
-  const [messages, setMessages] = useState([
-    {
-      id: 1,
-      sender: otherUser?.name || 'Provider',
-      message: 'Hi! I saw your booking request. I can help you with that.',
-      timestamp: '10:30 AM',
-      isCurrentUser: false
-    },
-    {
-      id: 2,
-      sender: currentUser?.name || 'You',
-      message: 'Great! What time works best for you?',
-      timestamp: '10:32 AM',
-      isCurrentUser: true
-    }
-  ]);
 
   useEffect(() => {
     scrollToBottom();
   }, [messages]);
 
+  useEffect(() => {
+    // Mark messages as read when chat is opened
+    if (isOpen && messages.length > 0) {
+      const unreadMessages = messages.filter(msg => 
+        msg.receiver_id === currentUser?.id && !msg.read_at
+      );
+      unreadMessages.forEach(msg => markAsRead(msg.id));
+    }
+  }, [isOpen, messages, currentUser?.id]);
+
   const scrollToBottom = () => {
     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
   };
 
-  const handleSendMessage = () => {
+  const handleSendMessage = async () => {
     if (!message.trim()) return;
 
-    const newMessage = {
-      id: messages.length + 1,
-      sender: currentUser?.name || 'You',
-      message: message,
-      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
-      isCurrentUser: true
-    };
-
-    setMessages([...messages, newMessage]);
+    await sendMessage(message);
     setMessage('');
   };
 
+  const handleKeyPress = (e: React.KeyboardEvent) => {
+    if (e.key === 'Enter' && !e.shiftKey) {
+      e.preventDefault();
+      handleSendMessage();
+    }
+  };
+
+  const playMessageSound = () => {
+    // Play a subtle notification sound
+    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
+    audio.volume = 0.1;
+    audio.play().catch(() => {}); // Ignore errors if audio can't play
+  };
+
   if (!isOpen) return null;
 
   return (
     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
       <div className="bg-white rounded-xl shadow-xl w-full max-w-md h-[600px] flex flex-col">
         {/* Header */}
         <div className="flex items-center justify-between p-4 border-b border-gray-200">
           <div className="flex items-center">
             <img
               src={otherUser?.image || `https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=50`}
               alt={otherUser?.name}
               className="w-10 h-10 rounded-full object-cover mr-3"
             />
             <div>
               <h3 className="font-semibold text-gray-900">{otherUser?.name}</h3>
-              <p className="text-sm text-green-600">Online</p>
+              <p className="text-sm text-green-600">
+                {otherUser?.availability || 'Online'}
+              </p>
             </div>
           </div>
-          <button
+          <div className="flex items-center space-x-2">
+            <button
+              onClick={() => setShowTranslation(!showTranslation)}
+              className={`p-2 rounded-lg transition-colors ${
+                showTranslation ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'
+              }`}
+              title="Toggle translation"
+            >
+              <Globe className="h-5 w-5" />
+            </button>
+            <button
             onClick={onClose}
             className="text-gray-500 hover:text-gray-700"
           >
             <X className="h-6 w-6" />
           </button>
+          </div>
         </div>
 
         {/* Messages */}
         <div className="flex-1 overflow-y-auto p-4 space-y-4">
           {messages.map((msg) => (
-            <div key={msg.id} className={`flex ${msg.isCurrentUser ? 'justify-end' : 'justify-start'}`}>
+            <div key={msg.id} className={`flex ${msg.sender_id === currentUser?.id ? 'justify-end' : 'justify-start'}`}>
               <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
-                msg.isCurrentUser 
+                msg.sender_id === currentUser?.id
                   ? 'bg-blue-600 text-white' 
                   : 'bg-gray-200 text-gray-900'
               }`}>
-                <p className="text-sm">{msg.message}</p>
-                <p className={`text-xs mt-1 ${
-                  msg.isCurrentUser ? 'text-blue-100' : 'text-gray-500'
+                <div>
+                  <p className="text-sm">
+                    {showTranslation && msg.translated_message 
+                      ? msg.translated_message 
+                      : msg.original_message
+                    }
+                  </p>
+                  {showTranslation && msg.translated_message && (
+                    <p className={`text-xs mt-1 opacity-75 ${
+                      msg.sender_id === currentUser?.id ? 'text-blue-100' : 'text-gray-500'
+                    }`}>
+                      Original: {msg.original_message}
+                    </p>
+                  )}
+                </div>
+                <p className={`text-xs mt-1 flex items-center justify-between ${
+                  msg.sender_id === currentUser?.id ? 'text-blue-100' : 'text-gray-500'
                 }`}>
-                  {msg.timestamp}
+                  <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
+                  {msg.sender_id === currentUser?.id && msg.read_at && (
+                    <span className="text-xs">✓✓</span>
+                  )}
                 </p>
               </div>
             </div>
           ))}
+          {messages.length === 0 && (
+            <div className="text-center text-gray-500 py-8">
+              <p>Start a conversation with {otherUser?.name}</p>
+              <p className="text-sm mt-1">Messages will appear here</p>
+            </div>
+          )}
           <div ref={messagesEndRef} />
         </div>
 
         {/* Input */}
         <div className="p-4 border-t border-gray-200">
+          {bookingId && (
+            <div className="mb-3 p-2 bg-blue-50 rounded-lg">
+              <p className="text-sm text-blue-800">
+                💼 This chat is related to your booking
+              </p>
+            </div>
+          )}
           <div className="flex items-center space-x-2">
             <button className="text-gray-500 hover:text-gray-700">
               <Paperclip className="h-5 w-5" />
             </button>
             <input
               type="text"
               value={message}
               onChange={(e) => setMessage(e.target.value)}
-              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
+              onKeyPress={handleKeyPress}
               placeholder="Type a message..."
               className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
             />
             <button className="text-gray-500 hover:text-gray-700">
               <Smile className="h-5 w-5" />
             </button>
             <button
               onClick={handleSendMessage}
               disabled={!message.trim()}
               className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
             >
               <Send className="h-5 w-5" />
             </button>
           </div>
+          
+          {getUnreadCount() > 0 && (
+            <div className="mt-2 text-center">
+              <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
+                {getUnreadCount()} unread messages
+              </span>
+            </div>
+          )}
         </div>
       </div>
     </div>
   );
 }