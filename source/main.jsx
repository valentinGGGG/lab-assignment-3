import React from 'react';
import { createRoot } from "react-dom/client";
import ImageGrid from './components/ImageGrid';

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <div>
      <ImageGrid />
    </div>
  </React.StrictMode>
);