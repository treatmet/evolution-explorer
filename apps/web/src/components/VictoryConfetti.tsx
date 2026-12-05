import { useEffect, useState, type CSSProperties } from 'react';

type ConfettiStyle = CSSProperties & {
  '--launch-x': string;
  '--drift': string;
  '--lift': string;
  '--spin': string;
};

const colors = ['#ffe08a', '#f6bf45', '#85efcc', '#f39ba8', '#bca3f5', '#fff4d1'];

export function VictoryConfetti() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(false), 4800);
    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <div className="victory-confetti" aria-hidden="true">
      {Array.from({ length: 96 }, (_, index) => {
        const style: ConfettiStyle = {
          '--launch-x': `${(index * 37) % 100}%`,
          '--drift': `${((index * 19) % 61) - 30}vw`,
          '--lift': `${75 + (index * 13) % 40}vh`,
          '--spin': `${(index % 2 === 0 ? 1 : -1) * (540 + (index * 17) % 540)}deg`,
          backgroundColor: colors[index % colors.length],
          animationDelay: `${(index * 23) % 400}ms`,
          animationDuration: `${3400 + (index * 31) % 800}ms`
        };
        return <span key={index} style={style} />;
      })}
    </div>
  );
}
