import React, { useEffect } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSenseBlockProps {
  client: string;
  slot: string;
  className?: string;
  style?: React.CSSProperties;
  format?: 'auto' | 'fluid' | 'rectangle' | 'vertical' | 'horizontal';
}

const AdSenseBlock: React.FC<AdSenseBlockProps> = ({
  client,
  slot,
  className = '',
  style = { display: 'block' },
  format = 'auto'
}) => {
  useEffect(() => {
    // Wrap the push call in a setTimeout to delay it slightly.
    // This gives the browser's rendering engine time to calculate the container's width,
    // which is necessary for responsive ads. This helps prevent the "availableWidth=0" error.
    const timeoutId = setTimeout(() => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error('AdSense error:', e);
      }
    }, 100); // A small delay like 100ms is usually sufficient.

    // Cleanup function to clear the timeout if the component unmounts
    return () => clearTimeout(timeoutId);
  }, [slot]); // Rerun if slot changes

  // Use a key to force re-render if slot changes, which helps with ad loading in SPA
  return (
    <div key={slot} className={`w-full min-h-[100px] bg-gray-100/50 flex items-center justify-center ${className}`}>
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      ></ins>
    </div>
  );
};

export default AdSenseBlock;
