import { useState } from 'react';

import ContactModal from '../contact/ContactModal';

/** Fixed top bar with the brand mark and the "Connect Us" call to action. */
export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <nav className="fixed w-full z-50 px-6 py-4 bg-white shadow-md">
        <div className="flex justify-between items-center">
          <a href="/">
            <img src="/logo/pfact_logo.png" alt="Pfactorial Technologies" className="h-5" />
          </a>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25 rounded-full transition-all duration-300 transform hover:scale-105"
          >
            Connect Us
          </button>
        </div>
      </nav>

      <ContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
