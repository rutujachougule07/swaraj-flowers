export const budgetBands = [
  { id: 'under-1500', label: 'Under ₹1,500', min: 0, max: 1499 },
  { id: '1500-2999', label: '₹1,500–2,999', min: 1500, max: 2999 },
  { id: '3000-4999', label: '₹3,000–4,999', min: 3000, max: 4999 },
  { id: '5000-plus', label: '₹5,000 and above', min: 5000, max: Infinity }
];

// Recipient edits group giftable event flowers by occasion and arrangement style.
export const recipients = {
  her: 'Her', him: 'Him', wife: 'Wife', husband: 'Husband',
  couples: 'Couples', mom: 'Mom', dad: 'Dad', friend: 'a Friend'
};

export function suitsRecipient(product, recipient) {
  if (!recipients[recipient]) return true;
  if (product.category !== 'event-flowers') return false;
  if (['wife', 'husband', 'couples'].includes(recipient)) return product.occasions?.includes('anniversary');
  if (['mom', 'dad', 'friend'].includes(recipient)) return product.occasions?.includes('birthday');
  return product.occasions?.some(tag => ['birthday', 'anniversary', 'special-gifts'].includes(tag));
}

const enquiryGroups = {
  roses: ['Photo rose', 'Message rose', 'Bulk rose orders'],
  celebrations: ['Birthday decoration', 'Anniversary decoration', 'Party decoration', 'Proposal decoration'],
  festivals: ['Diwali flowers', 'Christmas flowers', 'Rakhi flowers'],
  business: ['Corporate flower gifts'],
  delivery: ['Same day delivery'],
  wedding: ['Haldi & mehendi decoration', 'Wedding car decoration', 'Engagement decoration', 'Bridal shower decoration'],
  jaimala: ['Pastel varmala', 'Rajwadi varmala', 'Rose varmala', 'Jasmine & lotus varmala', 'Handmade varmala', 'Personalized garland']
};

export function enquiryTopicsForBranch(branch) {
  return Object.entries(enquiryGroups)
    .filter(([key]) => branch.hasWeddings || (key !== 'wedding' && key !== 'jaimala'))
    .flatMap(([, topics]) => topics);
}

export function menuForBranch(products, occasions, branch) {
  function shelf(label, filters = {}) {
    const { occasion, category, type, budget, recipient, badge } = filters;
    const band = budgetBands.find(item => item.id === budget);
    const available = products.some(p =>
      (!occasion || p.occasions?.includes(occasion)) &&
      (!category || [p.category, p.collection].includes(category)) &&
      (!type || p.flowerType === type) && suitsRecipient(p, recipient) && (!badge || p.badge === badge) &&
      (!band || (p.price >= band.min && p.price <= band.max))
    );
    const query = new URLSearchParams(filters).toString();
    return available ? { label, to: query ? '/shop?' + query : '/shop' } : null;
  }

  function enquiry(topic) {
    return { label: topic, to: '/contact?' + new URLSearchParams({ topic, branch: branch.id }) };
  }
  function group(label, ...links) {
    return { label, links: links.filter(Boolean) };
  }
  function budgetGroup(occasion) {
    return group('By budget', ...budgetBands.map(band =>
      shelf(band.label, occasion ? { occasion, budget: band.id } : { budget: band.id })
    ));
  }
  function occasionDepartment(label, occasion) {
    return { label, groups: [
      group(label + ' flowers',
        shelf('All ' + occasion + ' flowers', { occasion }),
        shelf('Bouquets', { occasion, category: 'celebration-bouquets' }),
        shelf('Roses', { occasion, type: 'Roses' }),
        shelf('Flower arrangements', { occasion, category: 'event-table-flowers' })),
      group('Gifts & extras',
        shelf('Flower baskets', { occasion, category: 'flower-baskets' }),
        shelf('Flowers & chocolates', { occasion, category: 'flowers-and-chocolates' }),
        enquiry(label + ' decoration')),
      group('By recipient', ...(occasion === 'birthday' ? ['her', 'him', 'mom', 'dad', 'friend'] : ['wife', 'husband', 'couples']).map(recipient => shelf('For ' + recipients[recipient], { occasion, recipient }))),
      budgetGroup(occasion)
    ] };
  }

  return [
    { label: 'Personalized Roses', groups: [
      group('Custom roses', { label: 'Build a rose bouquet', to: '/customize' },
        shelf('Roses & chocolates', { category: 'flowers-and-chocolates', type: 'Roses' })),
      group('Enquire about', ...enquiryGroups.roses.map(enquiry))
    ] },
    occasionDepartment('Birthday', 'birthday'),
    occasionDepartment('Anniversary & Chocolates', 'anniversary'),
    { label: 'Flowers', groups: [
      group('By type', shelf('All flowers'), ...['Roses', 'Lilies', 'Orchids', 'Tulips', 'Carnations'].map(type => shelf(type, { type }))),
      group('By style', shelf('Hand bouquets', { category: 'celebration-bouquets' }),
        shelf('Flower arrangements', { category: 'event-table-flowers' }),
        shelf('Flower baskets', { category: 'flower-baskets' }),
        shelf('Gift hampers', { category: 'flowers-and-chocolates' })),
      group('Collections', shelf('Best sellers', { badge: 'Bestseller' }), shelf('New arrivals', { badge: 'New Arrival' })),
      budgetGroup()
    ] },
    { label: 'Occasion', groups: [
      group('Shop by occasion', ...occasions.map(occ => shelf(occ.name, { occasion: occ.slug }))),
      group('Festival flower enquiries', ...enquiryGroups.festivals.map(enquiry))
    ] },
    { label: 'Decor & Events', groups: [
      group('Celebrations', shelf('All event flowers', { category: 'event-flowers' }),
        shelf('Dinner table flowers', { category: 'event-table-flowers' }),
        ...enquiryGroups.celebrations.map(enquiry)),
      ...(branch.hasWeddings ? [group('Wedding', shelf('All wedding flowers', { category: 'wedding-flowers' }),
        shelf('Bridal bouquets', { category: 'bridal-bouquets' }),
        shelf('Ceremony & reception', { category: 'ceremony-reception-flowers' }),
        ...enquiryGroups.wedding.map(enquiry))] : [])
    ] },
    ...(branch.hasWeddings ? [{ label: 'Jaimala', groups: [
      group('Wedding garland enquiries', ...enquiryGroups.jaimala.map(enquiry))
    ] }] : []),
    { label: 'Corporate Gift', groups: [
      group('Business gifts', shelf('Desk arrangements', { category: 'event-table-flowers' }),
        shelf('Gift baskets', { category: 'flower-baskets' }), ...enquiryGroups.business.map(enquiry))
    ] },
    { label: 'Delivery', groups: [
      group('Same day delivery', ...enquiryGroups.delivery.map(enquiry)),
      group('Cities', { label: 'Goa Store', to: '/contact?branch=goa' }, { label: 'Sangli Store', to: '/contact?branch=sangli' })
    ] }
  ];
}
