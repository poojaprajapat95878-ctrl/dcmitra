import React from 'react';

const WhatsAppButton: React.FC = () => {
  return (
    <a
      href="https://wa.me/9521045443"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-24 md:bottom-8 right-5 z-40 w-16 h-16 transition-transform duration-300 transform hover:scale-110"
    >
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/2044px-WhatsApp.svg.png"
        alt="WhatsApp Icon"
        className="w-full h-full object-contain drop-shadow-lg"
      />
    </a>
  );
};

export default WhatsAppButton;