import React from 'react';
import './/App.css';
import ImageToText from './/components/ImageToText';

function App() {
  return (
    <div className="App">
      <h1>Image to Text</h1>
      <p>Get texts from images</p>
      <ImageToText />
    </div>
  );
}

export default App;