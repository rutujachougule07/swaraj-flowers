import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import customizerData from '../data/customizerData.json';

export function BouquetChoices({ search = '', limit }) {
  const term = search.trim().toLowerCase();
  const flowers = customizerData.flowerTypes.filter(flower =>
    !term || ['flowers', 'bouquet', 'bouquets'].includes(term) ||
    [flower.name, ...flower.colors].some(value => value.toLowerCase().includes(term))
  );
  if (!flowers.length) return null;
  return (
    <div className="bouquet-choices">
      {flowers.slice(0, limit).map(flower => (
        <Link key={flower.id} to={'/customize?flower=' + flower.id}>
          <img loading="lazy" src={flower.image} alt="" />
          <span>{flower.name} <ArrowUpRight size={18} /></span>
        </Link>
      ))}
    </div>
  );
}
