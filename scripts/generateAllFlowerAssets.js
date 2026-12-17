import fs from 'fs';
import path from 'path';

const categories = {
  'rose-bouquets': [
    {
      id: 'red-velvet-roses',
      name: 'Red Velvet Ecuadorian Roses',
      color: '#9E1B32',
      accentColor: '#D83A56',
      flowerType: 'Rose',
      stems: 24,
      wrap: '#F5DCE2',
      ribbon: '#C5A46D'
    },
    {
      id: 'juliet-peach-roses',
      name: 'Juliet Peach Garden Roses',
      color: '#E07A5F',
      accentColor: '#F4A261',
      flowerType: 'Rose',
      stems: 18,
      wrap: '#F8F1EB',
      ribbon: '#B69A66'
    },
    {
      id: 'white-avalanche-roses',
      name: 'Avalanche Pure White Roses',
      color: '#F8F9FA',
      accentColor: '#E9ECEF',
      flowerType: 'Rose',
      stems: 20,
      wrap: '#E8EEE6',
      ribbon: '#A8B5A0'
    },
    {
      id: 'blush-pink-roses',
      name: 'Sweet Juliet Blush Pink Roses',
      color: '#E8889E',
      accentColor: '#F5DCE2',
      flowerType: 'Rose',
      stems: 24,
      wrap: '#FFFFFF',
      ribbon: '#C85B78'
    },
    {
      id: 'golden-sun-roses',
      name: 'Royal Yellow Sun Roses',
      color: '#F4B41A',
      accentColor: '#FDD835',
      flowerType: 'Rose',
      stems: 20,
      wrap: '#292525',
      ribbon: '#C5A46D'
    }
  ],
  'lily-bouquets': [
    {
      id: 'casablanca-white-lilies',
      name: 'Casablanca Pure White Lilies',
      color: '#FFFFFF',
      accentColor: '#F1F3F5',
      flowerType: 'Lily',
      stems: 12,
      wrap: '#F3DCD9',
      ribbon: '#B69A66'
    },
    {
      id: 'pink-stargazer-lilies',
      name: 'Stargazer Sunset Pink Lilies',
      color: '#C85B78',
      accentColor: '#E29578',
      flowerType: 'Lily',
      stems: 10,
      wrap: '#F8F1EB',
      ribbon: '#9E1B32'
    },
    {
      id: 'golden-asiatic-lilies',
      name: 'Golden Sunrise Asiatic Lilies',
      color: '#F9A825',
      accentColor: '#FBC02D',
      flowerType: 'Lily',
      stems: 12,
      wrap: '#E8EEE6',
      ribbon: '#6E7C66'
    },
    {
      id: 'oriental-empress-lilies',
      name: 'Imperial Fragrant Oriental Lilies',
      color: '#F48FB1',
      accentColor: '#FCE4EC',
      flowerType: 'Lily',
      stems: 16,
      wrap: '#292525',
      ribbon: '#C5A46D'
    }
  ],
  'tulip-collections': [
    {
      id: 'amsterdam-pastel-tulips',
      name: 'Amsterdam Pastel Dutch Tulips',
      color: '#F08080',
      accentColor: '#FFB6C1',
      flowerType: 'Tulip',
      stems: 30,
      wrap: '#F8F1EB',
      ribbon: '#B69A66'
    },
    {
      id: 'keukenhof-scarlet-tulips',
      name: 'Keukenhof Royal Scarlet Tulips',
      color: '#D83A56',
      accentColor: '#9E1B32',
      flowerType: 'Tulip',
      stems: 25,
      wrap: '#292525',
      ribbon: '#C5A46D'
    },
    {
      id: 'snow-queen-white-tulips',
      name: 'Snow Queen Pure White Tulips',
      color: '#FFFFFF',
      accentColor: '#E0E7FF',
      flowerType: 'Tulip',
      stems: 25,
      wrap: '#E8EEE6',
      ribbon: '#A8B5A0'
    },
    {
      id: 'purple-prince-tulips',
      name: 'Purple Prince Velvet Parrot Tulips',
      color: '#6A1B9A',
      accentColor: '#8E24AA',
      flowerType: 'Tulip',
      stems: 20,
      wrap: '#F3DCD9',
      ribbon: '#B69A66'
    }
  ],
  'orchid-arrangements': [
    {
      id: 'imperial-white-phalaenopsis',
      name: 'Imperial White Phalaenopsis Orchid',
      color: '#FFFFFF',
      accentColor: '#FFF3E0',
      flowerType: 'Orchid',
      stems: 8,
      wrap: '#F3DCD9',
      ribbon: '#B69A66'
    },
    {
      id: 'purple-dendrobium-spray',
      name: 'Singapore Purple Dendrobium Orchid',
      color: '#7B1FA2',
      accentColor: '#AB47BC',
      flowerType: 'Orchid',
      stems: 15,
      wrap: '#F8F1EB',
      ribbon: '#C5A46D'
    },
    {
      id: 'golden-cymbidium-urn',
      name: 'Royal Golden Cymbidium Orchid',
      color: '#FBC02D',
      accentColor: '#C2185B',
      flowerType: 'Orchid',
      stems: 6,
      wrap: '#292525',
      ribbon: '#B69A66'
    },
    {
      id: 'blue-singapore-orchid',
      name: 'Blue Lagoon Rare Dendrobium Orchid',
      color: '#1976D2',
      accentColor: '#42A5F5',
      flowerType: 'Orchid',
      stems: 12,
      wrap: '#E8EEE6',
      ribbon: '#1E3F20'
    }
  ],
  'carnations-gerberas': [
    {
      id: 'blush-carnation-bouquet',
      name: 'Romantic Blush Pink Carnation Posy',
      color: '#F48FB1',
      accentColor: '#F06292',
      flowerType: 'Carnation',
      stems: 24,
      wrap: '#F8F1EB',
      ribbon: '#C85B78'
    },
    {
      id: 'ruby-red-carnations',
      name: 'Scarlet Romance Dutch Carnations',
      color: '#C62828',
      accentColor: '#E53935',
      flowerType: 'Carnation',
      stems: 24,
      wrap: '#F3DCD9',
      ribbon: '#B69A66'
    },
    {
      id: 'vivid-sun-gerberas',
      name: 'Sunny Golden Yellow Gerberas',
      color: '#FBC02D',
      accentColor: '#FFA000',
      flowerType: 'Gerbera',
      stems: 16,
      wrap: '#E8EEE6',
      ribbon: '#6E7C66'
    },
    {
      id: 'coral-daisy-gerberas',
      name: 'Coral Kiss Exotic Gerbera Bouquet',
      color: '#FF7043',
      accentColor: '#F4511E',
      flowerType: 'Gerbera',
      stems: 18,
      wrap: '#292525',
      ribbon: '#C5A46D'
    }
  ],
  'peonies-hydrangeas': [
    {
      id: 'french-sarah-peonies',
      name: 'Sarah Bernhardt French Peonies',
      color: '#F8BBD0',
      accentColor: '#F48FB1',
      flowerType: 'Peony',
      stems: 12,
      wrap: '#F8F1EB',
      ribbon: '#C85B78'
    },
    {
      id: 'coral-sunset-peonies',
      name: 'Coral Charm Color-Changing Peonies',
      color: '#FF8A65',
      accentColor: '#FF7043',
      flowerType: 'Peony',
      stems: 10,
      wrap: '#F3DCD9',
      ribbon: '#B69A66'
    },
    {
      id: 'cloud-blue-hydrangeas',
      name: 'Dutch Cloud Sky Blue Hydrangeas',
      color: '#64B5F6',
      accentColor: '#42A5F5',
      flowerType: 'Hydrangea',
      stems: 6,
      wrap: '#E8EEE6',
      ribbon: '#1E3F20'
    },
    {
      id: 'porcelain-white-hydrangeas',
      name: 'Porcelain Snow Hydrangea Bloom',
      color: '#FFFFFF',
      accentColor: '#E0E0E0',
      flowerType: 'Hydrangea',
      stems: 6,
      wrap: '#292525',
      ribbon: '#C5A46D'
    }
  ],
  'luxury-flower-boxes': [
    {
      id: 'midnight-black-rose-box',
      name: 'Grand Royale 36 Red Rose Velvet Hatbox',
      color: '#9E1B32',
      accentColor: '#C62828',
      flowerType: 'RoseBox',
      stems: 36,
      wrap: '#1F1A17',
      ribbon: '#D4AF37'
    },
    {
      id: 'blush-suede-peony-box',
      name: 'Blush Suede Round Hatbox of Peonies',
      color: '#F48FB1',
      accentColor: '#F8BBD0',
      flowerType: 'PeonyBox',
      stems: 20,
      wrap: '#F3DCD9',
      ribbon: '#C85B78'
    },
    {
      id: 'emerald-orchid-box',
      name: 'Emerald Velvet Phalaenopsis Hatbox',
      color: '#FFFFFF',
      accentColor: '#E0F2F1',
      flowerType: 'OrchidBox',
      stems: 12,
      wrap: '#1E3F20',
      ribbon: '#D4AF37'
    },
    {
      id: 'ivory-gold-lily-box',
      name: 'Ivory Gold Crested Lily & Rose Box',
      color: '#FFF8E1',
      accentColor: '#FFE082',
      flowerType: 'LilyBox',
      stems: 24,
      wrap: '#FFFFFF',
      ribbon: '#B69A66'
    }
  ],
  'fresh-flower-baskets': [
    {
      id: 'english-willow-rose-basket',
      name: 'Elysian English Rose Willow Basket',
      color: '#E91E63',
      accentColor: '#F06292',
      flowerType: 'RoseBasket',
      stems: 24,
      wrap: '#C29B38',
      ribbon: '#6E7C66'
    },
    {
      id: 'sunflower-wildflower-basket',
      name: 'Tuscan Sunshine Sunflower Basket',
      color: '#FBC02D',
      accentColor: '#FFA000',
      flowerType: 'SunflowerBasket',
      stems: 18,
      wrap: '#B69A66',
      ribbon: '#1E3F20'
    },
    {
      id: 'pastel-cottage-basket',
      name: 'Pastel Country Garden Blossom Basket',
      color: '#BA68C8',
      accentColor: '#E1BEE7',
      flowerType: 'WildflowerBasket',
      stems: 22,
      wrap: '#A88434',
      ribbon: '#C85B78'
    },
    {
      id: 'white-lily-trug-basket',
      name: 'Royal Casablanca Lily & Rose Basket',
      color: '#FFFFFF',
      accentColor: '#E8F5E9',
      flowerType: 'LilyBasket',
      stems: 20,
      wrap: '#8D6E63',
      ribbon: '#D4AF37'
    }
  ],
  'customized-bouquets': [
    {
      id: 'bespoke-connoisseur-bouquet',
      name: 'Bespoke Connoisseur Custom Bouquet',
      color: '#9E1B32',
      accentColor: '#E91E63',
      flowerType: 'CustomBouquet',
      stems: 30,
      wrap: '#F3DCD9',
      ribbon: '#D4AF37'
    },
    {
      id: 'signature-couture-florist-choice',
      name: 'Signature Couture Florist’s Choice',
      color: '#EC407A',
      accentColor: '#F48FB1',
      flowerType: 'CustomBouquet',
      stems: 35,
      wrap: '#292525',
      ribbon: '#C5A46D'
    },
    {
      id: 'grand-celebration-commission',
      name: 'Personalized Grand Luxury Bouquet',
      color: '#C2185B',
      accentColor: '#F06292',
      flowerType: 'CustomBouquet',
      stems: 50,
      wrap: '#F8F1EB',
      ribbon: '#B69A66'
    }
  ]
};

function generateFlowerSVG(item, angle = 1) {
  const isSecondAngle = angle === 2;
  const bgGradStart = isSecondAngle ? '#FAF2EB' : '#FDF9F5';
  const bgGradEnd = isSecondAngle ? '#F3E4DC' : '#F5E6DE';

  // Specific botanical drawing based on flowerType
  let petalsSvg = '';

  if (item.flowerType.includes('Rose')) {
    // Elegant concentric swirling rose petals
    petalsSvg = `
      <g transform="translate(400, 380) scale(${isSecondAngle ? '1.1' : '1.0'})">
        <!-- Stem & Leaves -->
        <path d="M-10,120 Q-30,220 0,380" stroke="#2D5A27" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M10,140 Q30,240 10,380" stroke="#3A6E33" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M-50,220 Q-120,200 -100,160 Q-40,180 -40,220" fill="#3A6E33"/>
        <path d="M40,240 Q110,220 90,180 Q30,200 40,240" fill="#2D5A27"/>

        <!-- Outer Petals Layer 1 -->
        <circle cx="0" cy="0" r="140" fill="${item.accentColor}" opacity="0.9"/>
        <path d="M-130,-40 C-150,80 -60,150 0,150 C60,150 150,80 130,-40 C100,-120 -100,-120 -130,-40 Z" fill="${item.color}"/>
        <path d="M-100,-80 C-140,0 -80,100 0,110 C80,100 140,0 100,-80 C50,-130 -50,-130 -100,-80 Z" fill="${item.accentColor}" opacity="0.95"/>
        <!-- Mid Petals Layer 2 -->
        <path d="M-70,-60 C-100,-10 -60,70 0,80 C60,70 100,-10 70,-60 C40,-100 -40,-100 -70,-60 Z" fill="${item.color}"/>
        <path d="M-50,-40 C-70,0 -40,50 0,60 C40,50 70,0 50,-40 C30,-70 -30,-70 -50,-40 Z" fill="${item.accentColor}"/>
        <!-- Inner Petals Swirl -->
        <path d="M-25,-20 C-40,0 -20,30 0,35 C20,30 40,0 25,-20 C15,-40 -15,-40 -25,-20 Z" fill="${item.color}"/>
        <ellipse cx="0" cy="0" rx="15" ry="12" fill="${item.accentColor}"/>
        <path d="M-5,-5 Q0,10 8,0 Q0,-10 -5,-5" fill="#58101E" opacity="0.7"/>

        <!-- Dew drops -->
        <circle cx="45" cy="-25" r="5" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="-50" cy="30" r="4" fill="#FFFFFF" opacity="0.6"/>
      </g>
    `;
  } else if (item.flowerType.includes('Lily')) {
    // Majestic flared starburst lily petals with freckles & pollen stamens
    petalsSvg = `
      <g transform="translate(400, 370) scale(${isSecondAngle ? '1.05' : '1.0'})">
        <!-- Stem & Foliage -->
        <path d="M0,100 Q-15,220 0,380" stroke="#2D5A27" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M-20,200 Q-140,160 -110,120 Q-30,170 -10,200" fill="#3A6E33"/>
        <path d="M20,230 Q140,190 110,150 Q30,200 10,230" fill="#2D5A27"/>

        <!-- 6 Majestic Starburst Petals -->
        <!-- Top Petal -->
        <path d="M0,0 C-35,-80 -45,-160 0,-210 C45,-160 35,-80 0,0" fill="${item.color}" stroke="${item.accentColor}" stroke-width="2"/>
        <!-- Bottom Left Petal -->
        <path d="M0,0 C-70,30 -140,90 -170,140 C-110,140 -50,80 0,0" fill="${item.color}" stroke="${item.accentColor}" stroke-width="2"/>
        <!-- Bottom Right Petal -->
        <path d="M0,0 C70,30 140,90 170,140 C110,140 50,80 0,0" fill="${item.color}" stroke="${item.accentColor}" stroke-width="2"/>
        <!-- Top Left Petal -->
        <path d="M0,0 C-80,-30 -160,-50 -200,-90 C-150,-120 -80,-70 0,0" fill="${item.color}" stroke="${item.accentColor}" stroke-width="2"/>
        <!-- Top Right Petal -->
        <path d="M0,0 C80,-30 160,-50 200,-90 C150,-120 80,-70 0,0" fill="${item.color}" stroke="${item.accentColor}" stroke-width="2"/>
        <!-- Bottom Petal -->
        <path d="M0,0 C-30,60 -25,130 0,180 C25,130 30,60 0,0" fill="${item.color}" stroke="${item.accentColor}" stroke-width="2"/>

        <!-- Lily Freckles -->
        <circle cx="-15" cy="-40" r="2.5" fill="#9E1B32"/>
        <circle cx="12" cy="-55" r="2.5" fill="#9E1B32"/>
        <circle cx="-35" cy="-20" r="2" fill="#9E1B32"/>
        <circle cx="35" cy="-15" r="2.5" fill="#9E1B32"/>
        <circle cx="-20" cy="30" r="2" fill="#9E1B32"/>
        <circle cx="20" cy="35" r="2" fill="#9E1B32"/>

        <!-- Golden Stamens & Anthers -->
        <path d="M0,0 Q-20,-40 -35,-70" stroke="#7CB342" stroke-width="3" fill="none"/>
        <ellipse cx="-35" cy="-70" rx="8" ry="4" fill="#E65100" transform="rotate(-30 -35 -70)"/>

        <path d="M0,0 Q20,-40 35,-70" stroke="#7CB342" stroke-width="3" fill="none"/>
        <ellipse cx="35" cy="-70" rx="8" ry="4" fill="#E65100" transform="rotate(30 35 -70)"/>

        <path d="M0,0 Q-40,-15 -65,-30" stroke="#7CB342" stroke-width="3" fill="none"/>
        <ellipse cx="-65" cy="-30" rx="8" ry="4" fill="#E65100" transform="rotate(-60 -65 -30)"/>

        <path d="M0,0 Q40,-15 65,-30" stroke="#7CB342" stroke-width="3" fill="none"/>
        <ellipse cx="65" cy="-30" rx="8" ry="4" fill="#E65100" transform="rotate(60 65 -30)"/>

        <!-- Pistil center -->
        <circle cx="0" cy="0" r="12" fill="#8BC34A"/>
      </g>
    `;
  } else if (item.flowerType.includes('Tulip')) {
    // Sleek, classic Dutch tulip cup with curved stems
    petalsSvg = `
      <g transform="translate(400, 380) scale(${isSecondAngle ? '1.1' : '1.0'})">
        <!-- Elegant curved tulip stems -->
        <path d="M0,120 Q-40,240 0,380" stroke="#3A6E33" stroke-width="14" fill="none" stroke-linecap="round"/>
        <!-- Broad blade leaves -->
        <path d="M-20,180 Q-110,120 -80,20 Q-10,120 -10,180" fill="#2D5A27"/>
        <path d="M15,220 Q120,150 90,40 Q20,150 15,220" fill="#438A3A"/>

        <!-- Tulip Bulb / Chalice Petals -->
        <path d="M-90,-20 C-110,80 -60,130 0,130 C60,130 110,80 90,-20 C60,-90 -60,-90 -90,-20 Z" fill="${item.color}"/>
        <path d="M-75,-50 C-100,30 -50,110 0,120 C50,110 100,30 75,-50 C40,-100 -40,-100 -75,-50 Z" fill="${item.accentColor}"/>
        <!-- Center petal overlay -->
        <path d="M-40,-70 C-60,10 -30,90 0,110 C30,90 60,10 40,-70 C20,-95 -20,-95 -40,-70 Z" fill="${item.color}"/>
        <!-- Tip Highlights -->
        <path d="M0,-85 Q15,-60 0,-30 Q-15,-60 0,-85" fill="#FFFFFF" opacity="0.4"/>
      </g>
    `;
  } else if (item.flowerType.includes('Orchid')) {
    // Exotic cascading Phalaenopsis orchid with butterfly wings and lip
    petalsSvg = `
      <g transform="translate(400, 360) scale(${isSecondAngle ? '1.1' : '1.0'})">
        <!-- Arching branch -->
        <path d="M-120,380 Q-40,180 80,40 Q160,-50 200,-100" stroke="#3E2723" stroke-width="8" fill="none" stroke-linecap="round"/>
        <!-- Broad tropical leaves -->
        <path d="M-140,360 Q-240,320 -260,260 Q-180,300 -120,360" fill="#1B5E20"/>
        <path d="M-100,370 Q0,330 40,360 Q-50,380 -100,370" fill="#2E7D32"/>

        <!-- Main Butterfly Orchid Bloom -->
        <g transform="translate(20, 50)">
          <!-- Lateral Sepals -->
          <ellipse cx="-85" cy="45" rx="60" ry="45" fill="${item.color}" transform="rotate(35 -85 45)" stroke="${item.accentColor}" stroke-width="1.5"/>
          <ellipse cx="85" cy="45" rx="60" ry="45" fill="${item.color}" transform="rotate(-35 85 45)" stroke="${item.accentColor}" stroke-width="1.5"/>
          <!-- Dorsal Sepal (Top) -->
          <ellipse cx="0" cy="-85" rx="50" ry="65" fill="${item.color}" stroke="${item.accentColor}" stroke-width="1.5"/>
          <!-- Wide Wing Petals -->
          <ellipse cx="-75" cy="-20" rx="75" ry="60" fill="${item.accentColor}" opacity="0.95" transform="rotate(-15 -75 -20)"/>
          <ellipse cx="75" cy="-20" rx="75" ry="60" fill="${item.accentColor}" opacity="0.95" transform="rotate(15 75 -20)"/>
          <!-- Central Lip & Column -->
          <path d="M-25,10 C-40,40 -20,65 0,75 C20,65 40,40 25,10 Z" fill="#C2185B"/>
          <ellipse cx="0" cy="5" rx="14" ry="16" fill="#FDD835"/>
          <circle cx="0" cy="-5" r="6" fill="#FFFFFF"/>
        </g>
      </g>
    `;
  } else if (item.flowerType.includes('Box')) {
    // Couture round velvet hatbox filled with blossoms
    petalsSvg = `
      <g transform="translate(400, 390)">
        <!-- Blooms Dome on Top -->
        <circle cx="-60" cy="-70" r="50" fill="${item.color}"/>
        <circle cx="60" cy="-70" r="50" fill="${item.color}"/>
        <circle cx="0" cy="-100" r="55" fill="${item.accentColor}"/>
        <circle cx="-30" cy="-40" r="45" fill="${item.accentColor}"/>
        <circle cx="30" cy="-40" r="45" fill="${item.color}"/>
        <circle cx="0" cy="-50" r="40" fill="#FFFFFF" opacity="0.2"/>

        <!-- Velvet Hatbox Cylinder -->
        <rect x="-140" y="-10" width="280" height="240" rx="16" fill="${item.wrap}"/>
        <ellipse cx="0" cy="-10" rx="140" ry="24" fill="${item.wrap}" stroke="${item.ribbon}" stroke-width="3"/>
        <ellipse cx="0" cy="230" rx="140" ry="24" fill="${item.wrap}" opacity="0.9"/>

        <!-- Gold Crest & Branding on Box -->
        <circle cx="0" cy="90" r="38" fill="none" stroke="${item.ribbon}" stroke-width="2.5"/>
        <path d="M-15,90 L0,75 L15,90 L0,105 Z" fill="${item.ribbon}"/>
        <text x="0" y="145" font-family="'Playfair Display', serif" font-size="16" letter-spacing="4" fill="${item.ribbon}" text-anchor="middle" font-weight="600">SWARAJ FLORA</text>
        <text x="0" y="165" font-family="'DM Sans', sans-serif" font-size="10" letter-spacing="2" fill="${item.ribbon}" text-anchor="middle">HAUTE ATELIER</text>

        <!-- Satin Ribbon Bow -->
        <path d="M-140,50 L140,50" stroke="${item.ribbon}" stroke-width="14"/>
        <ellipse cx="-20" cy="50" rx="28" ry="16" fill="${item.ribbon}" transform="rotate(-20 -20 50)"/>
        <ellipse cx="20" cy="50" rx="28" ry="16" fill="${item.ribbon}" transform="rotate(20 20 50)"/>
        <circle cx="0" cy="50" r="10" fill="#B69A66"/>
      </g>
    `;
  } else if (item.flowerType.includes('Basket')) {
    // Woven willow basket brimming with flowers
    petalsSvg = `
      <g transform="translate(400, 390)">
        <!-- Floral Spray over top -->
        <circle cx="-70" cy="-50" r="45" fill="${item.color}"/>
        <circle cx="70" cy="-50" r="45" fill="${item.accentColor}"/>
        <circle cx="0" cy="-80" r="55" fill="${item.color}"/>
        <circle cx="-30" cy="-30" r="40" fill="${item.accentColor}"/>
        <circle cx="30" cy="-30" r="40" fill="#FFFFFF"/>
        <!-- Foliage fronds -->
        <path d="M-120,-40 Q-160,-70 -140,-100 Q-100,-70 -110,-40" fill="#2E7D32"/>
        <path d="M120,-40 Q160,-70 140,-100 Q100,-70 110,-40" fill="#388E3C"/>

        <!-- Basket Arch Handle -->
        <path d="M-130,0 C-130,-220 130,-220 130,0" stroke="${item.wrap}" stroke-width="16" fill="none" stroke-linecap="round"/>

        <!-- Woven Basket Body -->
        <path d="M-140,0 L-100,220 L100,220 L140,0 Z" fill="${item.wrap}"/>
        <!-- Wicker Texture Lines -->
        <path d="M-130,50 L130,50 M-120,100 L120,100 M-110,150 L110,150" stroke="#5D4037" stroke-width="3" opacity="0.4"/>
        <path d="M-80,0 L-60,220 M-30,0 L-20,220 M30,0 L20,220 M80,0 L60,220" stroke="#5D4037" stroke-width="3" opacity="0.4"/>

        <!-- Bow on Basket -->
        <ellipse cx="0" cy="10" rx="30" ry="18" fill="${item.ribbon}"/>
        <path d="M-15,15 L-30,60 M15,15 L30,60" stroke="${item.ribbon}" stroke-width="8" stroke-linecap="round"/>
      </g>
    `;
  } else {
    // Peonies, Hydrangeas, Gerberas, Carnations, Custom Bouquets
    petalsSvg = `
      <g transform="translate(400, 380) scale(${isSecondAngle ? '1.08' : '1.0'})">
        <!-- Stem & leaves -->
        <path d="M0,100 Q-20,220 0,380" stroke="#2D5A27" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M-30,190 Q-120,140 -80,90 Q-20,140 -10,190" fill="#3A6E33"/>
        <path d="M30,210 Q120,160 80,110 Q20,160 10,210" fill="#2E7D32"/>

        <!-- Multilayered Ruffled Blooms (Peony / Hydrangea / Carnation) -->
        <circle cx="0" cy="0" r="140" fill="${item.accentColor}" opacity="0.85"/>
        <circle cx="-50" cy="-30" r="70" fill="${item.color}" opacity="0.9"/>
        <circle cx="50" cy="-30" r="70" fill="${item.color}" opacity="0.9"/>
        <circle cx="-30" cy="40" r="65" fill="${item.accentColor}"/>
        <circle cx="30" cy="40" r="65" fill="${item.color}"/>
        <circle cx="0" cy="-10" r="60" fill="${item.color}"/>
        <circle cx="0" cy="0" r="40" fill="#FFFFFF" opacity="0.3"/>
        <circle cx="0" cy="0" r="20" fill="${item.accentColor}"/>

        <!-- Wrapping paper & ribbon cone -->
        <path d="M-110,140 L0,340 L110,140 Z" fill="${item.wrap}" opacity="0.95"/>
        <ellipse cx="0" cy="180" rx="25" ry="15" fill="${item.ribbon}"/>
        <path d="M-10,185 L-25,240 M10,185 L25,240" stroke="${item.ribbon}" stroke-width="6" stroke-linecap="round"/>
      </g>
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" width="800" height="900">
  <defs>
    <!-- Background Gradient -->
    <radialGradient id="bgGrad" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="${bgGradStart}"/>
      <stop offset="100%" stop-color="${bgGradEnd}"/>
    </radialGradient>

    <!-- Luxe Glow filter -->
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <!-- Canvas Background -->
  <rect width="800" height="900" fill="url(#bgGrad)"/>

  <!-- Subtle Botanical Watermark Frame -->
  <rect x="25" y="25" width="750" height="850" rx="20" fill="none" stroke="#C5A46D" stroke-width="1.5" stroke-opacity="0.35"/>
  <rect x="35" y="35" width="730" height="830" rx="14" fill="none" stroke="#C5A46D" stroke-width="0.75" stroke-opacity="0.25"/>

  <!-- Corner Flourishes -->
  <circle cx="45" cy="45" r="4" fill="#C5A46D" opacity="0.6"/>
  <circle cx="755" cy="45" r="4" fill="#C5A46D" opacity="0.6"/>
  <circle cx="45" cy="855" r="4" fill="#C5A46D" opacity="0.6"/>
  <circle cx="755" cy="855" r="4" fill="#C5A46D" opacity="0.6"/>

  <!-- Top Category Banner -->
  <g transform="translate(400, 80)">
    <rect x="-160" y="-18" width="320" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.9" stroke="#C5A46D" stroke-width="1"/>
    <text x="0" y="5" font-family="'DM Sans', sans-serif" font-size="12" letter-spacing="3" fill="#B76E79" text-anchor="middle" font-weight="700">SWARAJ FLORA ATELIER</text>
  </g>

  <!-- Flower Illustration -->
  ${petalsSvg}

  <!-- Lower Card Label & Flower Name -->
  <g transform="translate(400, 780)">
    <rect x="-260" y="-30" width="520" height="70" rx="35" fill="#FFFFFF" fill-opacity="0.95" stroke="#E2C99A" stroke-width="1.5" filter="url(#softGlow)"/>
    <text x="0" y="-3" font-family="'Playfair Display', Georgia, serif" font-size="20" font-weight="600" fill="#40352F" text-anchor="middle">${item.name}</text>
    <text x="0" y="22" font-family="'DM Sans', sans-serif" font-size="11" letter-spacing="2" fill="#B69A66" text-anchor="middle" font-weight="600">${item.stems} FRESH BLOOM STEMS • 100% LIVING FLORA</text>
  </g>
</svg>
`;
}

// Generate all files
let count = 0;
for (const [catSlug, items] of Object.entries(categories)) {
  const catDir = path.resolve('public', 'images', 'flowers', catSlug);
  if (!fs.existsSync(catDir)) {
    fs.mkdirSync(catDir, { recursive: true });
  }

  for (const item of items) {
    // Generate primary image (angle 1)
    const file1 = path.join(catDir, `${item.id}-1.svg`);
    fs.writeFileSync(file1, generateFlowerSVG(item, 1), 'utf8');

    // Generate secondary hover image (angle 2)
    const file2 = path.join(catDir, `${item.id}-2.svg`);
    fs.writeFileSync(file2, generateFlowerSVG(item, 2), 'utf8');

    count += 2;
  }
}

console.log(`Generated ${count} high-resolution floral vector artworks inside public/images/flowers/!`);
