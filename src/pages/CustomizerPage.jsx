import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import customizerData from '../data/customizerData.json';
import { useApp } from '../context/AppContext';
import { Sparkles, Calendar, ShoppingBag, Check, ShieldCheck, Flower2, Heart } from 'lucide-react';

export const CustomizerPage = () => {
  const { addToCart, formatPrice } = useApp();

  const [params] = useSearchParams();
  const initialFlower = customizerData.flowerTypes.find(f => f.id === params.get('flower')) || customizerData.flowerTypes[0];

  // Selection states
  const [selectedFlower, setSelectedFlower] = useState(initialFlower);
  const [selectedColor, setSelectedColor] = useState(initialFlower.colors[0]);
  const [selectedSize, setSelectedSize] = useState(customizerData.sizes[1]); // Classic 24 Stems
  const [selectedStyle, setSelectedStyle] = useState(customizerData.arrangementStyles[0]);
  const [selectedWrap, setSelectedWrap] = useState(customizerData.wrappingPapers[0]);
  const [selectedRibbon, setSelectedRibbon] = useState(customizerData.ribbons[0]);
  const [selectedCard, setSelectedCard] = useState(customizerData.greetingCards[0]);
  const [personalMessage, setPersonalMessage] = useState(
    'Wishing you radiant moments, fragrant memories, and blooms as everlasting as our bond.'
  );
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [deliverySlot, setDeliverySlot] = useState('Sunset Evening (5:00 PM - 8:00 PM)');

  // Dynamic price calculation
  const flowersBaseCost = selectedFlower.basePricePerStem * selectedSize.stems;
  const styleCost = selectedStyle.price;
  const wrapCost = selectedWrap.price;
  const cardCost = selectedCard.price;

  const calculatedTotalPrice = Math.round(
    flowersBaseCost * selectedSize.multiplier * 0.75 + styleCost + wrapCost + cardCost
  );

  const handleAddCustomBouquetToCart = () => {
    const customBouquetProduct = {
      id: `custom-bouquet-${selectedFlower.id}-${selectedSize.id}`,
      name: `Bespoke ${selectedFlower.name}`,
      category: 'customized-bouquets',
      price: calculatedTotalPrice,
      originalPrice: Math.round(calculatedTotalPrice * 1.25),
      images: [selectedFlower.image, selectedFlower.image]
    };

    const customOptions = {
      customName: `Bespoke ${selectedSize.name}: ${selectedFlower.name} in ${selectedColor}`,
      calculatedPrice: calculatedTotalPrice,
      previewImage: selectedFlower.image,
      summary: `${selectedSize.stems} Fresh Stems (${selectedColor}) | ${selectedStyle.name} | ${selectedWrap.name} | ${selectedRibbon.name} | ${selectedCard.name}`,
      flowerType: selectedFlower.name,
      flowerColor: selectedColor,
      size: selectedSize.name,
      stems: selectedSize.stems,
      style: selectedStyle.name,
      wrapping: selectedWrap.name,
      ribbon: selectedRibbon.name,
      card: selectedCard.name,
      message: personalMessage,
      deliveryDate,
      deliverySlot
    };

    addToCart(customBouquetProduct, 1, customOptions);
  };

  return (
    <div className="customizer-page">
      <div className="container">
        {/* Header */}
        <div className="section-header">
          <span className="editorial-eyebrow">Swaraj Florist Bespoke Atelier</span>
          <h1 className="section-title">CRAFT YOUR CUSTOMIZED BOUQUET</h1>
          <p className="section-subtitle">
            Take the master florist's seat. Choose rare bloom varieties, tailored stem counts, luxury wrapping papers, and handwritten cards to craft an unforgettable floral creation.
          </p>
        </div>

        <div className="customizer-layout">
          {/* Left Column: Real-time Visual Bouquet Preview */}
          <div className="customizer-preview-card">
            <div className="customizer-preview-image-box">
              <img
                src={selectedFlower.image}
                alt={selectedFlower.name}
                className="customizer-preview-image"
              />
              <div className="customizer-live-badge">
                <Sparkles size={14} /> Live Floral Atelier Preview
              </div>
              <div className="customizer-price-badge">
                {formatPrice(calculatedTotalPrice)}
              </div>
            </div>

            <div className="customizer-preview-summary">
              <h3 className="preview-summary-title">
                {selectedSize.name} {selectedFlower.name}
              </h3>

              <div className="preview-specs-grid">
                <div className="preview-spec-row">
                  <strong>Color:</strong> {selectedColor}
                </div>
                <div className="preview-spec-row">
                  <strong>Stems:</strong> {selectedSize.stems} Stems
                </div>
                <div className="preview-spec-row">
                  <strong>Style:</strong> {selectedStyle.name}
                </div>
                <div className="preview-spec-row">
                  <strong>Wrap:</strong> {selectedWrap.name}
                </div>
              </div>

              {/* Swatches Visual Bar */}
              <div className="preview-swatches">
                <div className="swatch-item">
                  <div className="swatch-circle" style={{ backgroundColor: selectedWrap.color }} />
                  <span>Paper</span>
                </div>
                <div className="swatch-item">
                  <div className="swatch-circle" style={{ backgroundColor: selectedRibbon.color }} />
                  <span>Ribbon</span>
                </div>
                <div className="swatch-item">
                  <Calendar size={15} color="var(--accent-gold)" />
                  <span>{deliveryDate}</span>
                </div>
              </div>

              {/* Handwritten Card Snippet */}
              {personalMessage && (
                <div
                  style={{
                    background: 'var(--bg-secondary-light)',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: '3px solid var(--accent-primary)',
                    fontSize: '0.82rem',
                    fontStyle: 'italic',
                    color: 'var(--text-main)',
                    lineHeight: 1.5
                  }}
                >
                  "{personalMessage}"
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem', padding: '1rem' }}
                onClick={handleAddCustomBouquetToCart}
              >
                <ShoppingBag size={17} /> Add Bespoke Flowers to Bag • {formatPrice(calculatedTotalPrice)}
              </button>
            </div>
          </div>

          {/* Right Column: Step-by-Step Customization Panel */}
          <div className="customizer-builder">
            {/* Step 1: Flower Variety & Color */}
            <div className="customizer-step-card">
              <div className="step-header">
                <div className="step-label">
                  <span className="step-index-badge active">1</span>
                  <h3 className="step-title-text">Select Fresh Flower Cultivar</h3>
                </div>
              </div>

              <div className="flower-options-grid" style={{ marginBottom: '1.25rem' }}>
                {customizerData.flowerTypes.map((flower) => (
                  <div
                    key={flower.id}
                    className={`flower-option-item ${selectedFlower.id === flower.id ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedFlower(flower);
                      setSelectedColor(flower.colors[0]);
                    }}
                  >
                    <img
                      src={flower.image}
                      alt={flower.name}
                      className="flower-option-thumb"
                    />
                    <span className="flower-option-name">{flower.name}</span>
                    <span className="flower-option-price">
                      from {formatPrice(flower.basePricePerStem)} / stem
                    </span>
                  </div>
                ))}
              </div>

              {/* Color Palette */}
              <div style={{ marginTop: '1rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: '0.5rem' }}>
                  Select Bloom Color Tone:
                </span>
                <div className="pill-options-group">
                  {selectedFlower.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`pill-option-btn ${selectedColor === color ? 'selected' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {selectedColor === color && <Check size={13} style={{ marginRight: '4px' }} />}
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2: Bouquet Size & Stem Count */}
            <div className="customizer-step-card">
              <div className="step-header">
                <div className="step-label">
                  <span className="step-index-badge active">2</span>
                  <h3 className="step-title-text">Bouquet Size & Stem Count</h3>
                </div>
              </div>

              <div className="sizes-grid">
                {customizerData.sizes.map((size) => (
                  <div
                    key={size.id}
                    className={`size-option-card ${selectedSize.id === size.id ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    <div className="size-title-row">
                      <span className="size-name">{size.name}</span>
                      <span className="size-stem-count">{size.stems} Fresh Stems</span>
                    </div>
                    <p className="size-desc">{size.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3: Floral Arrangement Style */}
            <div className="customizer-step-card">
              <div className="step-header">
                <div className="step-label">
                  <span className="step-index-badge active">3</span>
                  <h3 className="step-title-text">Flower Presentation Style</h3>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {customizerData.arrangementStyles.map((style) => (
                  <div
                    key={style.id}
                    className={`size-option-card ${selectedStyle.id === style.id ? 'selected' : ''}`}
                    onClick={() => setSelectedStyle(style)}
                  >
                    <div className="size-title-row">
                      <span className="size-name">{style.name}</span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                        {style.price > 0 ? `+${formatPrice(style.price)}` : 'Included'}
                      </span>
                    </div>
                    <p className="size-desc">{style.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 4: Wrapping Paper & Ribbon */}
            <div className="customizer-step-card">
              <div className="step-header">
                <div className="step-label">
                  <span className="step-index-badge active">4</span>
                  <h3 className="step-title-text">Presentation Wrapping & Ribbon</h3>
                </div>
              </div>

              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: '0.5rem' }}>
                Imported French Wrapping Paper:
              </span>
              <div className="pill-options-group" style={{ marginBottom: '1.25rem' }}>
                {customizerData.wrappingPapers.map((wrap) => (
                  <button
                    key={wrap.id}
                    type="button"
                    className={`pill-option-btn ${selectedWrap.id === wrap.id ? 'selected' : ''}`}
                    onClick={() => setSelectedWrap(wrap)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <span
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        backgroundColor: wrap.color,
                        border: '1px solid #ccc'
                      }}
                    />
                    {wrap.name} {wrap.price > 0 ? `(+${formatPrice(wrap.price)})` : '(Included)'}
                  </button>
                ))}
              </div>

              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: '0.5rem' }}>
                Hand-Tied Silk / Velvet Ribbon:
              </span>
              <div className="pill-options-group">
                {customizerData.ribbons.map((ribbon) => (
                  <button
                    key={ribbon.id}
                    type="button"
                    className={`pill-option-btn ${selectedRibbon.id === ribbon.id ? 'selected' : ''}`}
                    onClick={() => setSelectedRibbon(ribbon)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <span
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        backgroundColor: ribbon.color,
                        border: '1px solid #ccc'
                      }}
                    />
                    {ribbon.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 5: Greeting Card & Personalized Message */}
            <div className="customizer-step-card">
              <div className="step-header">
                <div className="step-label">
                  <span className="step-index-badge active">5</span>
                  <h3 className="step-title-text">Calligraphy Greeting Card & Note</h3>
                </div>
              </div>

              <div className="pill-options-group" style={{ marginBottom: '1rem' }}>
                {customizerData.greetingCards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    className={`pill-option-btn ${selectedCard.id === card.id ? 'selected' : ''}`}
                    onClick={() => setSelectedCard(card)}
                  >
                    {card.name} {card.price > 0 ? `(+${formatPrice(card.price)})` : '(Complimentary)'}
                  </button>
                ))}
              </div>

              <div className="form-group">
                <label className="form-label">Personal Message for Recipient:</label>
                <textarea
                  rows={3}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder="Pen your heartfelt sentiments here..."
                  maxLength={250}
                  style={{ width: '100%', resize: 'vertical' }}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                  {personalMessage.length}/250 characters
                </span>
              </div>
            </div>

            {/* Step 6: Delivery Schedule */}
            <div className="customizer-step-card">
              <div className="step-header">
                <div className="step-label">
                  <span className="step-index-badge active">6</span>
                  <h3 className="step-title-text">Hand-Tied Delivery Schedule</h3>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Preferred Delivery Date:</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Preferred Time Slot:</label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value="Morning Express (8:00 AM - 11:00 AM)">
                      Morning Express (8:00 AM - 11:00 AM)
                    </option>
                    <option value="Afternoon Blossom (1:00 PM - 4:00 PM)">
                      Afternoon Blossom (1:00 PM - 4:00 PM)
                    </option>
                    <option value="Sunset Evening (5:00 PM - 8:00 PM)">
                      Sunset Evening (5:00 PM - 8:00 PM)
                    </option>
                    <option value="Midnight Surprise (11:00 PM - 12:00 AM)">
                      Midnight Surprise (11:00 PM - 12:00 AM)
                    </option>
                  </select>
                </div>
              </div>

              {/* Bottom Mobile Action Button */}
              <div style={{ marginTop: '2rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '1rem' }}
                  onClick={handleAddCustomBouquetToCart}
                >
                  <ShoppingBag size={17} /> Add Bespoke Flowers to Bag • {formatPrice(calculatedTotalPrice)}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
