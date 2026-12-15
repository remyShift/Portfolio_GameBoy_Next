import { useEffect, useRef, useState } from 'react';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');

function loaderWelcome(target: HTMLElement, count: number, string: string) {
  let iterations = 0;
  const interval = setInterval(() => {
    target.innerText = target.innerText
      .split('')
      .map((letter, index) => {
        if (index < iterations) {
          return string[index];
        }
        return alphabet[Math.floor(Math.random() * alphabet.length)];
      })
      .join('');
    if (iterations >= count) {
      clearInterval(interval);
    }
    iterations += 1 / 2;
  }, 60);
}

interface DividerProps {
  children: React.ReactNode;
  onClick?: () => void;
}

export default function Divider({ children, onClick }: DividerProps) {
  const textRef = useRef(null);
  const [prevY, setPrevY] = useState<number | null>(null);

  useEffect(() => {
    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        const currentY = entry.boundingClientRect.top;
        if (entry.isIntersecting && textRef.current && (prevY === null || currentY < prevY) && children && !onClick) {
          loaderWelcome(textRef.current, children.toString().length, children.toString());
        }
        setPrevY(currentY);
      });
    };

    const observer = new IntersectionObserver(handleIntersection, { threshold: 0.1 });
    if (textRef.current) {
      observer.observe(textRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [children, onClick, prevY]);

  const handleMouseEnter = () => {
    if (textRef.current && children && !onClick) {
      loaderWelcome(textRef.current, children.toString().length, children.toString());
    }
  };

  return (
    <div className="my-4 flex w-[80%] items-center rounded-full md:my-6 lg:my-10">
      <div className="flex-1 border-b border-wine"></div>
      <h2
        ref={textRef}
        className={`cursor-default font-gillSans text-xl font-bold text-black md:text-2xl lg:text-3xl ${onClick ? 'flex w-[10%] cursor-pointer items-center justify-center rounded-full border-2 border-wine py-2 text-center hover:bg-wine hover:text-white' : ''}`}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
      >
        {children}
      </h2>
      <div className="flex-1 border-b border-wine"></div>
    </div>
  );
}
