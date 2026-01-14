import { LoadingOutlined } from '@ant-design/icons';
import PropType from 'prop-types';
import React, { useState, useEffect } from 'react';
import fallbackImage from '@/images/logo-full.png';

const loadedImages = {};

const ImageLoader = ({ src, alt, className }) => {
  const [loaded, setLoaded] = useState(!!loadedImages[src]);

  useEffect(() => {
    setLoaded(!!loadedImages[src]);
  }, [src]);

  const onLoad = () => {
    loadedImages[src] = true;
    setLoaded(true);
  };

  const fallback = fallbackImage;

  const onError = (e) => {
    if (!e || !e.currentTarget) return;

    // If the image already points to the fallback, stop trying and mark as loaded
    if (e.currentTarget.src === fallback) {
      setLoaded(true);
      return;
    }

    // Replace with bundled fallback image (this will trigger onLoad when it succeeds)
    e.currentTarget.src = fallback;
  };

  return (
    <>
      {!loaded && (
        <LoadingOutlined style={{
          position: 'absolute', top: 0, bottom: 0, right: 0, left: 0, margin: 'auto'
        }}
        />
      )}
      <img
        alt={alt || ''}
        className={`${className || ''} ${loaded ? 'is-img-loaded' : 'is-img-loading'}`}
        onLoad={onLoad}
        onError={onError}
        src={src}
      />
    </>
  );
};

ImageLoader.defaultProps = {
  className: 'image-loader'
};

ImageLoader.propTypes = {
  src: PropType.string.isRequired,
  alt: PropType.string,
  className: PropType.string
};

export default ImageLoader;
