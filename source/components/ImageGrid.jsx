import { useState, useEffect, useCallback } from 'react';
import '../styles/ImageGrid.css';

const images = [
  'brocade1.jpg',
  'dadapanel1.jpg',
  'panel1.jpg',
  'textfrag2.jpg',
  'textfrag3.jpg',
  'textilefrag1.jpg',
  'veil1.jpg',
  'womanstrous1.jpg',
  'youthfallen1.jpg',
  'towelend1.jpg',
  'rdifftex1.jpg',
  'rdifftex2.jpg',
  'rdifftex3.jpg',
  'rdifftext4.jpg',
  'rdifftex5.jpg',
];

const ImageGrid = () => {
  const [cells, setCells] = useState(Array(25).fill().map(() => ({
    currentImage: null,
    history: []
  })));
  // uploadedImages holds data URLs for local uploads; store them in localStorage
  const [uploadedImages, setUploadedImages] = useState(() => {
    try {
      const raw = localStorage.getItem('uploadedImages');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  // file input ref-like behavior: to trigger the hidden input via button
  const handleUploadClick = () => {
    const input = document.getElementById('image-upload-input');
    if (input) input.click();
  };

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const toDataURL = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    try {
      const dataUrls = await Promise.all(files.map(f => toDataURL(f)));
      const newUploaded = [...uploadedImages, ...dataUrls];
      setUploadedImages(newUploaded);
      try { localStorage.setItem('uploadedImages', JSON.stringify(newUploaded)); } catch (err) {}
      // clear the input so same-file uploads are possible again
      e.target.value = '';
    } catch (err) {
      console.error('Failed to read files', err);
    }
  };
  
  const handleDragStart = (e, token) => {
    // token format: 'public:filename' or 'uploaded:idx'
    e.dataTransfer.setData('text/plain', token);
    try {
      // set drag image for nicer UX
      const img = new Image();
      if (token.startsWith('uploaded:')) {
        const idx = parseInt(token.split(':')[1], 10);
        img.src = uploadedImages[idx];
      } else if (token.startsWith('public:')) {
        const filename = token.split(':')[1];
        img.src = `/${filename}`;
      } else {
        img.src = '';
      }
      img.onload = () => e.dataTransfer.setDragImage(img, 20, 20);
    } catch (err) {
      // ignore
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('drag-over');
  };

  const handleDragEnd = () => {
    document.querySelectorAll('.grid-item').forEach(item => {
      item.classList.remove('drag-over');
    });
  };

  const handleDrop = (e, cellIndex) => {
    e.preventDefault();
    const token = e.dataTransfer.getData('text/plain');
    let image = null;
    if (!token) return;
    if (token.startsWith('uploaded:')) {
      const idx = parseInt(token.split(':')[1], 10);
      image = uploadedImages[idx];
    } else if (token.startsWith('public:')) {
      image = token.split(':')[1];
    } else {
      // fallback: token itself (could be old format)
      image = token;
    }

    if (!image) return;

    setCells(prevCells => {
      const newCells = [...prevCells];
      const cell = { ...newCells[cellIndex] };

      if (cell.currentImage) {
        cell.history = [...cell.history, cell.currentImage];
      }

      cell.currentImage = image;
      newCells[cellIndex] = cell;

      return newCells;
    });
  };

  const revertToPrevious = useCallback((cellIndex, e) => {
    e.preventDefault();
    setCells(prevCells => {
      const newCells = [...prevCells];
      const cell = { ...newCells[cellIndex] };

      if (cell.history.length > 0) {
        const lastImage = cell.history[cell.history.length - 1];
        cell.currentImage = lastImage;
        cell.history = cell.history.slice(0, -1);
        newCells[cellIndex] = cell;
      }

      return newCells;
    });
  }, []);

  return (
    <div className="page-container">
      <div className="sidebar">
        <button className="upload-button" onClick={handleUploadClick}>Upload</button>
        <input
          id="image-upload-input"
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={handleFilesSelected}
        />

        {/* built-in public images */}
        {images.map((image, index) => (
          <div 
            key={`public-${index}`} 
            className="sidebar-item"
            draggable="true"
            onDragStart={(e) => handleDragStart(e, `public:${image}`)}
            onDragEnd={handleDragEnd}
          >
            <img src={`/${image}`} alt={`Image ${index + 1}`} />
          </div>
        ))}

        {/* uploaded images (data URLs) */}
        {uploadedImages.map((dataUrl, idx) => (
          <div
            key={`uploaded-${idx}`}
            className="sidebar-item"
            draggable="true"
            onDragStart={(e) => handleDragStart(e, `uploaded:${idx}`)}
            onDragEnd={handleDragEnd}
          >
            <img src={dataUrl} alt={`Uploaded ${idx + 1}`} />
          </div>
        ))}
      </div>
      <div className="grid-container">
        {cells.map((cell, index) => (
          <div
            key={index}
            className="grid-item"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => {
              handleDrop(e, index);
              handleDragEnd();
            }}
          >
            {cell.currentImage && (
              <img
                src={cell.currentImage.startsWith('data:') ? cell.currentImage : `/${cell.currentImage}`}
                alt=""
                draggable={false}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGrid;