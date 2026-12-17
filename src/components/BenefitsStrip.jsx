import React from 'react';
import { Flower2, Scissors, Sparkles, Award } from 'lucide-react';

export const BenefitsStrip = () => {
  const benefits = [
    {
      id: 1,
      title: 'High Florist Quality',
      description: 'Ensuring pristine, living florist-grade blooms.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="benefit-svg-icon">
          <path d="M12 2C9 5 5 9 5 13a7 7 0 0 0 14 0c0-4-4-8-7-11Z" />
          <path d="M12 13v7" />
          <path d="M9 16c1.5.5 3 0 3 0" />
        </svg>
      )
    },
    {
      id: 2,
      title: 'Fresh Flower Collections',
      description: 'Daily harvests from ethical botanical growers.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="benefit-svg-icon">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2a4 4 0 0 1 4 4c0 2-2 3-4 6-2-3-4-4-4-6a4 4 0 0 1 4-4Z" />
          <path d="M8 8a4 4 0 0 0-6 4c0 2 3 3 6 3 1-3 0-6 0-7Z" />
          <path d="M16 8a4 4 0 0 1 6 4c0 2-3 3-6 3-1-3 0-6 0-7Z" />
        </svg>
      )
    },
    {
      id: 3,
      title: 'Customizable Flowers',
      description: 'Bespoke arrangements to your specific emotions.',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="benefit-svg-icon">
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <line x1="20" y1="4" x2="8.12" y2="15.88" />
          <line x1="14.47" y1="14.48" x2="20" y2="20" />
          <line x1="8.12" y1="8.12" x2="12" y2="12" />
        </svg>
      )
    }
  ];

  return (
    <section className="benefits-strip-section" aria-label="Swaraj Florist Commitments">
      <div className="benefits-container">
        {benefits.map((item) => (
          <div key={item.id} className="benefit-item">
            <div className="benefit-icon-circle">
              {item.icon}
            </div>
            <div className="benefit-text-group">
              <h4 className="benefit-item-title">{item.title}</h4>
              <p className="benefit-item-description">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
