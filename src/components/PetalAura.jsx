import React from 'react';

export const PetalAura = () => {
  // Pre-calculated petal parameters with rich colors matching Ruchi & FloralHub
  const petals = [
    { top: '10%', left: '6%', size: 20, delay: '0s', duration: '12s', rotate: '25deg', color: 'radial-gradient(circle at 30% 30%, #F5DCE2 0%, #C85B78 100%)' },
    { top: '32%', left: '3%', size: 26, delay: '2.5s', duration: '16s', rotate: '60deg', color: 'radial-gradient(circle at 30% 30%, #D83A56 0%, #9E1B32 100%)' },
    { top: '72%', left: '10%', size: 18, delay: '1s', duration: '11s', rotate: '40deg', color: 'radial-gradient(circle at 30% 30%, #FDF0F4 0%, #E8889E 100%)' },
    { top: '15%', right: '8%', size: 24, delay: '1.8s', duration: '14s', rotate: '-30deg', color: 'radial-gradient(circle at 30% 30%, #FDF0F4 0%, #B69A66 100%)' },
    { top: '50%', right: '5%', size: 30, delay: '3.5s', duration: '17s', rotate: '-65deg', color: 'radial-gradient(circle at 30% 30%, #F5DCE2 0%, #C85B78 100%)' },
    { top: '80%', right: '12%', size: 22, delay: '0.8s', duration: '13s', rotate: '-15deg', color: 'radial-gradient(circle at 30% 30%, #D83A56 0%, #9E1B32 100%)' }
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 1
      }}
    >
      {petals.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: p.top,
            left: p.left,
            right: p.right,
            width: `${p.size}px`,
            height: `${p.size * 1.5}px`,
            background: p.color,
            borderRadius: '50% 0 50% 50%',
            opacity: 0.55,
            filter: 'drop-shadow(0 4px 10px rgba(200, 91, 120, 0.25))',
            transform: `rotate(${p.rotate})`,
            animation: `floatingPetal ${p.duration} infinite ease-in-out ${p.delay}`
          }}
        />
      ))}
      <style>{`
        @keyframes floatingPetal {
          0%, 100% {
            transform: translateY(0) rotate(0deg) scale(1);
          }
          50% {
            transform: translateY(-28px) rotate(20deg) scale(1.08);
          }
        }
      `}</style>
    </div>
  );
};
