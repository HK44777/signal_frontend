import React from "react";

export default function Toast({ message, show }: { message: string; show: boolean }) {
  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-accent text-white px-4 py-2 rounded-lg shadow-lg">
      {message}
    </div>
  );
}
