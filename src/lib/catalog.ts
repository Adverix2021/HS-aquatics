export interface CatalogItem {
  id: string;
  category: string;
  name: string;
  price: number;
  inStock: boolean;
  metadata?: string;
  bulkPricing?: { quantity: number; price: number };
}

export interface RawCatalogItem {
  category: string;
  name: string;
  price: number;
  inStock: boolean;
  metadata?: string;
  bulkPricing?: string;
}

export const RAW_CATALOG: RawCatalogItem[] = [
  { "category": "Angels", "name": "Jet Black", "price": 95, "inStock": true },
  { "category": "Angels", "name": "Albino Platinum", "price": 350, "inStock": true },
  { "category": "Angels", "name": "Red Cap Red Eyes", "price": 450, "metadata": "4 inch +", "inStock": true },
  { "category": "Angels", "name": "Philippine Blue Angel", "price": 90, "inStock": true },
  { "category": "Angels", "name": "Rio Nanay", "price": 250, "metadata": "2 to 3 inch", "inStock": true },
  { "category": "Angels", "name": "Albino Dantum", "price": 2999, "metadata": "4 inch +", "bulkPricing": "2 pcs for 5000", "inStock": true },
  { "category": "Angels", "name": "Altum Angel", "price": 7000, "bulkPricing": "12999 pair", "inStock": true },
  { "category": "Angels", "name": "Smokey XL", "price": 120, "inStock": true },
  { "category": "Angels", "name": "Marble Angel", "price": 65, "inStock": true },
  { "category": "Angels", "name": "Scar Marble", "price": 65, "inStock": true },
  { "category": "Angels", "name": "Super Red Koi", "price": 250, "inStock": true },
  { "category": "Gourami", "name": "Vaillant's Chocolate Gourami", "price": 220, "bulkPricing": "399 for 2 pcs", "inStock": true },
  { "category": "Gourami", "name": "Leopard Gourami", "price": 150, "inStock": true },
  { "category": "Gourami", "name": "Dwarf Red Gourami", "price": 90, "metadata": "2 inch", "inStock": true },
  { "category": "Gourami", "name": "Dwarf Blue Gourami", "price": 90, "metadata": "2 inch", "inStock": true },
  { "category": "Gourami", "name": "Neon Blue Gourami", "price": 90, "inStock": true },
  { "category": "Gourami", "name": "Red Lily Gourami", "price": 99, "metadata": "2 inch", "inStock": true },
  { "category": "Barbs", "name": "Cherry Barb L", "price": 40, "bulkPricing": "420 dozen", "inStock": true },
  { "category": "Barbs", "name": "Drape Fin Barb", "price": 45, "bulkPricing": "450 dozen", "inStock": true },
  { "category": "Barbs", "name": "Black Ruby Barb", "price": 70, "bulkPricing": "700 dozen", "inStock": true },
  { "category": "Barbs", "name": "Odessa Barb", "price": 70, "bulkPricing": "700 dozen", "inStock": true },
  { "category": "Barbs", "name": "8 Bands Barb", "price": 110, "bulkPricing": "999 dozen", "inStock": true },
  { "category": "Dollar", "name": "5 Band Dollar", "price": 750, "inStock": true },
  { "category": "Dollar", "name": "Silver Dollar", "price": 95, "bulkPricing": "999 dozen", "inStock": true },
  { "category": "Corydoras", "name": "Green Cory", "price": 49, "inStock": true },
  { "category": "Corydoras", "name": "Pepper Cory", "price": 49, "inStock": true },
  { "category": "Corydoras", "name": "Albino Cory", "price": 49, "inStock": true },
  { "category": "Corydoras", "name": "Panda Cory", "price": 130, "bulkPricing": "4 for 440", "inStock": true },
  { "category": "Corydoras", "name": "Sterbas Cory XL", "price": 200, "bulkPricing": "4 for 699", "inStock": true },
  { "category": "Corydoras", "name": "Julii Cory", "price": 240, "bulkPricing": "799 for 4 pcs", "inStock": true },
  { "category": "Corydoras", "name": "Similis Cory", "price": 240, "bulkPricing": "4 for 880", "inStock": true },
  { "category": "Corydoras", "name": "Adolfo Cory", "price": 390, "bulkPricing": "1400 for 4 pcs", "inStock": true },
  { "category": "Corydoras", "name": "Orange Venezuela Cory", "price": 250, "inStock": true },
  { "category": "Corydoras", "name": "Peru Gold Cory", "price": 599, "bulkPricing": "4 for 2260", "inStock": true },
  { "category": "Shrimps", "name": "Red Shrimp", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Shrimps", "name": "Blue Shrimp", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Shrimps", "name": "Yellow Shrimp", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Shrimps", "name": "Amano Shrimp", "price": 145, "bulkPricing": "1450 dozen", "inStock": true },
  { "category": "Betta", "name": "Black Samurai Plakat (M)", "price": 350, "inStock": true },
  { "category": "Betta", "name": "Neon Candy Plakat (M)", "price": 300, "inStock": true },
  { "category": "Betta", "name": "Galaxy Plakat (M)", "price": 299, "inStock": true },
  { "category": "Betta", "name": "Hell Boy Plakat Betta (M)", "price": 300, "inStock": true },
  { "category": "Pleco", "name": "L144 Super Red", "price": 340, "metadata": "3 to 3.5 cm", "inStock": true },
  { "category": "Pleco", "name": "L183 (2.5 cm)", "price": 799, "inStock": true },
  { "category": "Pleco", "name": "L183 (3 to 3.5 cm)", "price": 1100, "inStock": true },
  { "category": "Pleco", "name": "L183 (4 to 4.5 cm)", "price": 1600, "inStock": true },
  { "category": "Pleco", "name": "L397", "price": 1800, "metadata": "4 to 4.5 cm", "inStock": true },
  { "category": "Pleco", "name": "L333", "price": 1800, "metadata": "3.5 to 4 cm", "inStock": true },
  { "category": "Pleco", "name": "L519", "price": 1600, "metadata": "3 to 3.2 cm", "inStock": true },
  { "category": "Pleco", "name": "L236", "price": 2500, "metadata": "3 to 3.5 cm", "inStock": true },
  { "category": "Pleco", "name": "L471", "price": 1600, "metadata": "2.5 to 3 cm", "inStock": true },
  { "category": "Pleco", "name": "Black Bristlenose", "price": 250, "metadata": "6 to 7 cm", "inStock": true },
  { "category": "Pleco", "name": "Albino Bristlenose Longfin", "price": 350, "metadata": "4 to 5 cm", "inStock": true },
  { "category": "Pleco", "name": "Black Bristlenose Longfin", "price": 350, "metadata": "4 to 5 cm", "inStock": true },
  { "category": "Flowerhorn", "name": "SRD Monster Cock", "price": 1550, "metadata": "4 to 5 inch", "inStock": true },
  { "category": "Loach", "name": "Kuhli Loach", "price": 70, "inStock": true },
  { "category": "Loach", "name": "Borneo Loach", "price": 150, "inStock": true },
  { "category": "Loach", "name": "Hill Stream Loach", "price": 300, "inStock": true },
  { "category": "Loach", "name": "Yoyo Loach", "price": 70, "bulkPricing": "6 for 360", "inStock": true },
  { "category": "Livebearers", "name": "Orange Rice Fish", "price": 70, "bulkPricing": "720 dozen", "inStock": true },
  { "category": "Apistogramma", "name": "Agassizii Double Red", "price": 350, "inStock": true },
  { "category": "Livebearers", "name": "Rainbow Kribensis", "price": 99, "metadata": "3.5 to 4 cm", "inStock": true },
  { "category": "Livebearers", "name": "Albino Kribensis", "price": 210, "metadata": "4 to 7 cm", "inStock": true },
  { "category": "Goby", "name": "Peacock Goby", "price": 300, "inStock": true },
  { "category": "Livebearers", "name": "Balloon Gold Rams", "price": 220, "inStock": true },
  { "category": "Livebearers", "name": "German Veiltail Ram", "price": 299, "inStock": true },
  { "category": "Livebearers", "name": "Electric Blue Ram", "price": 249, "inStock": true },
  { "category": "Goby", "name": "Tiger Goby", "price": 135, "inStock": true },
  { "category": "Goby", "name": "Blue Neon Goby", "price": 160, "inStock": true },
  { "category": "Goby", "name": "Red Papua Goby", "price": 180, "inStock": true },
  { "category": "Goby", "name": "Astro Blue Goby", "price": 270, "inStock": true },
  { "category": "Goby", "name": "Mini Bumble Bee Goby", "price": 49, "inStock": true },
  { "category": "Algae Eaters", "name": "Pea Puffer", "price": 25, "inStock": true },
  { "category": "Algae Eaters", "name": "Otocinclus", "price": 190, "inStock": true },
  { "category": "Algae Eaters", "name": "Silver Hatchet", "price": 110, "inStock": true },
  { "category": "Algae Eaters", "name": "Thailand Glass Catfish", "price": 150, "bulkPricing": "6 pcs for 799", "inStock": true },
  { "category": "Algae Eaters", "name": "Royal Whiptail", "price": 399, "bulkPricing": "2 for 699", "inStock": true },
  { "category": "Algae Eaters", "name": "Red Lizard Whiptail", "price": 349, "inStock": true },
  { "category": "Killifish", "name": "Nothobranchius Guentheri", "price": 369, "bulkPricing": "2 for 699", "inStock": true },
  { "category": "Killifish", "name": "Clown Killi Fish", "price": 100, "bulkPricing": "2 for 179", "inStock": true },
  { "category": "Killifish", "name": "Gardneri Killi Fish", "price": 160, "bulkPricing": "299 for 2 pcs", "inStock": true },
  { "category": "Killifish", "name": "Neon Yellow Panchax", "price": 90, "inStock": true },
  { "category": "Livebearers", "name": "Mickey Mouse Platy", "price": 30, "bulkPricing": "4 for 100", "inStock": true },
  { "category": "Livebearers", "name": "Sunset Platy", "price": 35, "bulkPricing": "4 for 120", "inStock": true },
  { "category": "Livebearers", "name": "Tuxedo Platy", "price": 35, "bulkPricing": "4 for 120", "inStock": true },
  { "category": "Livebearers", "name": "Black Moon Tail Molly", "price": 40, "bulkPricing": "4 for 140", "inStock": true },
  { "category": "Livebearers", "name": "Platinum Blue Tail Balloon Molly (IMP)", "price": 140, "inStock": true },
  { "category": "Livebearers", "name": "Orange White Lyretail Balloon Molly", "price": 80, "inStock": true },
  { "category": "Livebearers", "name": "Pineapple Swordtail", "price": 25, "inStock": true },
  { "category": "Livebearers", "name": "Platinum Red Dumbo Ear (M/F)", "price": 100, "inStock": true },
  { "category": "Livebearers", "name": "Chilli Mosaic Guppy (M/F)", "price": 90, "inStock": true },
  { "category": "Livebearers", "name": "Purple Berry Guppy (M/F)", "price": 90, "inStock": true },
  { "category": "Livebearers", "name": "Blue Endler Guppy (Male Only)", "price": 80, "inStock": true },
  { "category": "Livebearers", "name": "Red Endler Guppy (Male Only)", "price": 80, "inStock": true },
  { "category": "Livebearers", "name": "Golden Endler Guppy (Male Only)", "price": 80, "inStock": true },
  { "category": "Livebearers", "name": "Tiger Endler (Male Only)", "price": 80, "inStock": true },
  { "category": "Algae Eaters", "name": "Anchor Catfish", "price": 30, "inStock": true },
  { "category": "Snails", "name": "Military Helmet Nerite Snail", "price": 100, "inStock": true },
  { "category": "Snails", "name": "Killer Snail", "price": 50, "bulkPricing": "Buy 3 Get 1 Free", "inStock": true },
  { "category": "Snails", "name": "Red Spotted Nerite Snail", "price": 100, "inStock": true },
  { "category": "Snails", "name": "Assorted Horn Nerite Snail", "price": 100, "inStock": true },
  { "category": "Snails", "name": "Batman Snail", "price": 100, "inStock": true },
  { "category": "Rasbora", "name": "Emerald Dwarf Rasbora", "price": 110, "bulkPricing": "999 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Harlequin Rasbora", "price": 60, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Hengeli Rasbora", "price": 60, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Strawberry Rasbora", "price": 60, "bulkPricing": "550 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Dwarf Rasbora", "price": 50, "bulkPricing": "480 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Galaxy Rasbora", "price": 100, "bulkPricing": "999 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Sawbwa Rasbora", "price": 90, "bulkPricing": "899 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Least Rasbora", "price": 60, "bulkPricing": "550 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Merah Rasbora", "price": 60, "bulkPricing": "550 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Red Tail Rasbora", "price": 40, "bulkPricing": "440 dozen", "inStock": true },
  { "category": "Rasbora", "name": "Black Scissortail Rasbora", "price": 50, "bulkPricing": "500 dozen", "inStock": true },
  { "category": "Tetra", "name": "Green Neon Tetra", "price": 75, "bulkPricing": "850 dozen", "inStock": true },
  { "category": "Tetra", "name": "Diamond Tetra", "price": 60, "bulkPricing": "699 dozen", "inStock": true },
  { "category": "Tetra", "name": "Neon Tetra", "price": 20, "bulkPricing": "200 dozen", "inStock": true },
  { "category": "Tetra", "name": "Glass Bloodfin Tetra", "price": 30, "bulkPricing": "300 dozen", "inStock": true },
  { "category": "Tetra", "name": "Glowlight Tetra", "price": 40, "bulkPricing": "400 dozen", "inStock": true },
  { "category": "Tetra", "name": "Albino Glowlight Tetra", "price": 40, "bulkPricing": "400 dozen", "inStock": true },
  { "category": "Tetra", "name": "Black Neon Tetra", "price": 30, "bulkPricing": "300 dozen", "inStock": true },
  { "category": "Tetra", "name": "Rummy Nose Tetra", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Tetra", "name": "Brilliant Rummy Nose", "price": 90, "bulkPricing": "799 dozen", "inStock": true },
  { "category": "Tetra", "name": "Ember Tetra (IMP)", "price": 40, "bulkPricing": "399 dozen", "inStock": true },
  { "category": "Tetra", "name": "Cardinal Tetra M", "price": 50, "bulkPricing": "500 dozen", "inStock": true },
  { "category": "Tetra", "name": "Cardinal Tetra XL", "price": 90, "bulkPricing": "900 dozen", "inStock": true },
  { "category": "Tetra", "name": "Rosy Fin Tetra", "price": 40, "bulkPricing": "400 dozen", "inStock": true },
  { "category": "Tetra", "name": "Costa Tetra", "price": 40, "bulkPricing": "400 dozen", "inStock": true },
  { "category": "Tetra", "name": "Albino Pristella Tetra", "price": 30, "bulkPricing": "299 dozen", "inStock": true },
  { "category": "Tetra", "name": "Black Palmeri Tetra", "price": 50, "bulkPricing": "550 dozen", "inStock": true },
  { "category": "Tetra", "name": "Black Phantom Tetra", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Tetra", "name": "Yellow Phantom Tetra", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Tetra", "name": "Columbian Tetra", "price": 40, "bulkPricing": "400 dozen", "inStock": true },
  { "category": "Tetra", "name": "Purple Emperor Tetra", "price": 50, "bulkPricing": "500 dozen", "inStock": true },
  { "category": "Tetra", "name": "Balloon Hockey Stick Tetra", "price": 80, "bulkPricing": "799 dozen", "inStock": true },
  { "category": "Tetra", "name": "Veiltail Surfi Tetra", "price": 90, "bulkPricing": "799 dozen", "inStock": true },
  { "category": "Tetra", "name": "Emperor Tetra", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Tetra", "name": "Rathbuni Tetra", "price": 50, "bulkPricing": "540 dozen", "inStock": true },
  { "category": "Tetra", "name": "Lemon Tetra", "price": 30, "bulkPricing": "300 dozen", "inStock": true },
  { "category": "Tetra", "name": "Red Pencil Tetra", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Tetra", "name": "Golden Pencil Tetra", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Tetra", "name": "Congo Tetra", "price": 180, "bulkPricing": "6 for 990", "inStock": true },
  { "category": "Tetra", "name": "Albino Congo Tetra", "price": 190, "bulkPricing": "1990 dozen", "inStock": true },
  { "category": "Tetra", "name": "Golden Mountain Minnow", "price": 25, "bulkPricing": "200 dozen", "inStock": true },
  { "category": "Tetra", "name": "Black Mountain Minnow", "price": 25, "bulkPricing": "200 dozen", "inStock": true },
  { "category": "Rainbow", "name": "Neon Rainbow", "price": 50, "bulkPricing": "499 dozen", "inStock": true },
  { "category": "Rainbow", "name": "Threadfin Rainbow", "price": 80, "bulkPricing": "899 dozen", "inStock": true },
  { "category": "Rainbow", "name": "Gertrude's Rainbow Fish", "price": 80, "bulkPricing": "799 dozen", "inStock": true },
  { "category": "Rainbow", "name": "Forktail Rainbow", "price": 90, "bulkPricing": "899 dozen", "inStock": true },
  { "category": "Rainbow", "name": "Red Rainbow", "price": 99, "bulkPricing": "12 for 999", "inStock": true },
  { "category": "Rainbow", "name": "Blue Rainbow", "price": 180, "bulkPricing": "6 for 960", "inStock": true },
  { "category": "Algae Eaters", "name": "Siamese Algae Eater", "price": 50, "inStock": true },
  { "category": "Algae Eaters", "name": "Golden Algae Eater", "price": 50, "inStock": true },
  { "category": "Algae Eaters", "name": "True Flying Fox", "price": 80, "inStock": true },
  { "category": "Algae Eaters", "name": "Panda Garra", "price": 180, "bulkPricing": "2 for 320", "inStock": true }
];

export function parseBulkPricing(itemPrice: number, str?: string): { quantity: number; price: number } | undefined {
  if (!str) return undefined;

  const lowercase = str.toLowerCase().trim();

  // "Buy 3 Get 1 Free" -> quantity: 4, price: 3 * itemPrice
  if (lowercase.includes("buy 3 get 1 free")) {
    return { quantity: 4, price: itemPrice * 3 };
  }

  // "pair" -> quantity = 2
  if (lowercase.includes("pair")) {
    const match = lowercase.match(/\d+/);
    if (match) {
      return { quantity: 2, price: parseInt(match[0], 10) };
    }
    return { quantity: 2, price: itemPrice * 2 };
  }

  // "dozen" -> quantity = 12
  if (lowercase.includes("dozen")) {
    const match = lowercase.match(/\d+/);
    if (match) {
      return { quantity: 12, price: parseInt(match[0], 10) };
    }
    return { quantity: 12, price: itemPrice * 12 };
  }

  // Standard digit parsing
  const matches = lowercase.match(/\d+/g);
  if (matches && matches.length >= 2) {
    const nums = matches.map(n => parseInt(n, 10));
    // The smaller number is quantity, larger is the total price
    const quantity = Math.min(...nums);
    const price = Math.max(...nums);
    return { quantity, price };
  } else if (matches && matches.length === 1) {
    // If only one number found, assume it is price and look at keywords for quantity
    const price = parseInt(matches[0], 10);
    if (lowercase.includes("pair")) {
      return { quantity: 2, price };
    } else if (lowercase.includes("dozen")) {
      return { quantity: 12, price };
    }
  }

  return undefined;
}

export function generateId(category: string, name: string): string {
  return `${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export const PROCESSED_CATALOG: CatalogItem[] = RAW_CATALOG.map((item) => {
  return {
    id: generateId(item.category, item.name),
    category: item.category,
    name: item.name,
    price: item.price,
    inStock: item.inStock !== false,
    metadata: item.metadata,
    bulkPricing: parseBulkPricing(item.price, item.bulkPricing)
  };
});

export function getItemsByCategory(category: string): CatalogItem[] {
  const lower = category.toLowerCase();
  if (lower === 'fish') {
    return PROCESSED_CATALOG.filter(
      (item) => item.category.toLowerCase() !== 'shrimps' && item.category.toLowerCase() !== 'snails'
    );
  }
  return PROCESSED_CATALOG.filter(
    (item) => item.category.toLowerCase() === lower
  );
}

export function calculateBulkPrice(item: CatalogItem, quantity: number): number {
  if (!item.bulkPricing || quantity < item.bulkPricing.quantity) {
    return item.price * quantity;
  }
  
  // Apply bulk pricing
  const bulkQty = item.bulkPricing.quantity;
  const bulkPrice = item.bulkPricing.price;
  
  const bulkBatches = Math.floor(quantity / bulkQty);
  const remaining = quantity % bulkQty;
  
  return (bulkBatches * bulkPrice) + (remaining * item.price);
}
