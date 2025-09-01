import React, { useState, useEffect, useRef } from 'react';
import lottie from 'lottie-web';

const placeholderSvgUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='1.5' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5' /%3E%3C/svg%3E";

interface ServiceIconProps {
  iconUrl: string | null | undefined;
  altText: string;
  className?: string;
}

const ServiceIcon: React.FC<ServiceIconProps> = ({ iconUrl, altText, className = "w-full h-full object-contain" }) => {
  const isLottie = typeof iconUrl === 'string' && iconUrl.endsWith('.json');
  const [animationData, setAnimationData] = useState<unknown | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Effect to fetch animation data
  useEffect(() => {
    if (isLottie && iconUrl) {
      setAnimationData(null); // Reset on url change to handle component reuse
      fetch(iconUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
          setAnimationData(data);
        })
        .catch(error => {
          console.error('Error fetching Lottie animation:', iconUrl, error);
        });
    }
  }, [iconUrl, isLottie]);

  // Effect to render the Lottie animation
  useEffect(() => {
    if (animationData && containerRef.current) {
        const anim = lottie.loadAnimation({
            container: containerRef.current,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: animationData,
        });
        return () => anim.destroy();
    }
  }, [animationData]);


  if (!iconUrl) {
      return <img src={placeholderSvgUrl} alt={altText} className={className} />;
  }

  if (isLottie) {
    return (
        <div ref={containerRef} className={className} role="img" aria-label={altText}>
          {!animationData && <div className="w-full h-full bg-slate-200 dark:bg-slate-700 animate-pulse rounded-md" />}
        </div>
    );
  }

  return (
    <img
      src={iconUrl}
      alt={altText}
      className={className}
      onError={(e) => (e.currentTarget.src = placeholderSvgUrl)}
    />
  );
};

export default ServiceIcon;
