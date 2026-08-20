export interface CatalogItem {
  id: string;
  _id?: string;
  category: string;
  categories?: string[];
  name: string;
  title?: string;
  scientificName?: string;
  price: number;
  offerPrice?: number;
  inStock: boolean;
  stockQuantity?: number;
  size?: string;
  sizes?: any[];
  selectedSize?: string;
  metadata?: string;
  bulkPricing?: { quantity: number; price: number };
  hasBulkDiscount?: boolean;
  bulkQuantity?: number;
  discountAmount?: number;
  bulkDiscountAmount?: number;
  bulkDiscountPercentage?: number;
  image?: string;
  imageUrl?: string;
  images?: string[];
  description?: string;
  careGuide?: string;
  shippingPolicy?: string;
  liveArrivalGuarantee?: boolean;
  views?: number;
  sales?: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}

export interface RawCatalogItem {
  category: string;
  name: string;
  price: number;
  offerPrice?: number;
  inStock: boolean;
  metadata?: string;
  bulkPricing?: string;
  image?: string;
  images?: string[];
  sizes?: string[];
  description?: string;
}

export const RAW_CATALOG: RawCatalogItem[] = [
  {"category":"Angels","name":"Jet Black","price":95,"inStock":true,"image":"/jett black angel fish.png"},
  {"category":"Angels","name":"Albino Platinum","price":350,"inStock":true,"image":"/albino platinum.png"},
  {"category":"Angels","name":"Red Cap Red Eyes","price":450,"metadata":"4 inch +","inStock":true,"image":"/red cap red eyes angel.png"},
  {"category":"Angels","name":"Philippine Blue Angel","price":90,"inStock":true,"image":"/philippine-blue-angelfish-1200x630-1.png"},
  {"category":"Angels","name":"Rio Nanay","price":250,"metadata":"2 to 3 inch","inStock":true,"image":"/rio nanay ANgel.png"},
  {"category":"Angels","name":"Albino Dantum","price":2999,"metadata":"4 inch +","bulkPricing":"2 pcs for 5000","inStock":true,"image":"/albino dantum.png"},
  {"category":"Angels","name":"Altum Angel","price":7000,"bulkPricing":"12999 pair","inStock":true,"image":"/altum angel.png"},
  {"category":"Angels","name":"Smokey XL","price":120,"inStock":true,"image":"/smokey XL.jpg"},
  {"category":"Angels","name":"Marble Angel","price":65,"inStock":true,"image":"/Garnelio-Zierfisch-skalar-marmor-pterophyllum-scalare-dnz.jpg"},
  {"category":"Angels","name":"Scar Marble","price":65,"inStock":true,"image":"/scar marble angel.png"},
  {"category":"Angels","name":"Super Red Koi","price":250,"inStock":true,"image":"/super red koi.png"},
  {"category":"Gourami","name":"Vaillant's Chocolate Gourami","price":220,"bulkPricing":"399 for 2 pcs","inStock":true,"image":"/vaillants chocolate gourmi1800x1800.png"},
  {"category":"Gourami","name":"Leopard Gourami","price":150,"inStock":true},
  {"category":"Gourami","name":"Dwarf Red Gourami","price":90,"metadata":"2 inch","inStock":true,"image":"/fire-red-gourami-600x600.png"},
  {"category":"Gourami","name":"Dwarf Blue Gourami","price":90,"metadata":"2 inch","inStock":true,"image":"/GOURAMI-BLUE-OPALINE-Trichopodus-trichopterus.jpg"},
  {"category":"Gourami","name":"Neon Blue Gourami","price":90,"inStock":true,"image":"/Dwarf-Neon-Blue-Gourami-Trichogaster-Lalius-Freshw-9.png"},
  {"category":"Gourami","name":"Red Lily Gourami","price":99,"metadata":"2 inch","inStock":true,"image":"/red-lily-gourami-pair-1773916631.png"},
  {"category":"Barbs","name":"Cherry Barb L","price":40,"bulkPricing":"420 dozen","inStock":true},
  {"category":"Barbs","name":"Drape Fin Barb","price":45,"bulkPricing":"450 dozen","inStock":true,"image":"/Drape-Fin-Barb_1200x.png"},
  {"category":"Barbs","name":"Black Ruby Barb","price":70,"bulkPricing":"700 dozen","inStock":true,"image":"/black rubybarb.jpeg"},
  {"category":"Barbs","name":"Odessa Barb","price":70,"bulkPricing":"700 dozen","inStock":true,"image":"/odessa barb.jpg"},
  {"category":"Barbs","name":"8 Bands Barb","price":110,"bulkPricing":"999 dozen","inStock":true,"image":"/432-eight-banded-false-barb-7.png"},
  {"category":"Dollar","name":"5 Band Dollar","price":750,"inStock":true,"image":"/striped-silver-dollar-1.jpg"},
  {"category":"Dollar","name":"Silver Dollar","price":95,"bulkPricing":"999 dozen","inStock":true,"image":"/Silver-Dollar-Metynnis-Argenteus-3_09453471-1.jpeg"},
  {"category":"Dollar","name":"Blackberry Silver Dollar","price":950,"inStock":true,"image":"/BLACKBERRY_SILVER_DOLLAR_Myleus_.Sp_Blackberry.png"},
  {"category":"Corydoras","name":"Green Cory","price":49,"inStock":true,"image":"/emerald-green-cory-catfish.jpg"},
  {"category":"Corydoras","name":"Pepper Cory","price":49,"inStock":true,"image":"/Offering-Corydoras-paleatus-Pepper-Cory__57284.jpg"},
  {"category":"Corydoras","name":"Albino Cory","price":49,"inStock":true,"image":"/albino cory.png"},
  {"category":"Corydoras","name":"Panda Cory","price":130,"bulkPricing":"4 for 440","inStock":true,"image":"/Panda-Cory-in-an-aquarium-2048x1364.jpg"},
  {"category":"Corydoras","name":"Sterbas Cory XL","price":200,"bulkPricing":"4 for 699","inStock":true,"image":"/Cory-Sterbai2014.jpg"},
  {"category":"Corydoras","name":"Julii Cory","price":240,"bulkPricing":"799 for 4 pcs","inStock":true,"image":"/julii-cory-1024x682.jpg"},
  {"category":"Corydoras","name":"Similis Cory","price":240,"bulkPricing":"4 for 880","inStock":true,"image":"/Corydoras_similis.jpg"},
  {"category":"Corydoras","name":"Adolfo Cory","price":390,"bulkPricing":"1400 for 4 pcs","inStock":true,"image":"/Adolfo-Cory-Catfish-6_1024x1024.png"},
  {"category":"Corydoras","name":"Orange Venezuela Cory","price":250,"inStock":true,"image":"/orange venezuela cory.png"},
  {"category":"Corydoras","name":"Peru Gold Cory","price":599,"bulkPricing":"4 for 2260","inStock":true,"image":"/peru gold cory.png"},
  {"category":"Shrimps","name":"Red Shrimp","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/red cherry shrimp.png"},
  {"category":"Shrimps","name":"Blue Shrimp","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/blue shrimp.png"},
  {"category":"Shrimps","name":"Yellow Shrimp","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/yellow shrimp"},
  {"category":"Shrimps","name":"Amano Shrimp","price":145,"bulkPricing":"1450 dozen","inStock":true,"image":"/amano shrimp.png"},
  {"category":"Betta","name":"Black Samurai Plakat (M)","price":350,"inStock":true,"image":"/black-samurai-plakat-male-betta-fish_2.png"},
  {"category":"Betta","name":"Neon Candy Plakat (M)","price":300,"inStock":true,"image":"/neon candy plakat"},
  {"category":"Betta","name":"Galaxy Plakat (M)","price":299,"inStock":true,"image":"/galaxy-plakat-betta-male-1762676197.png"},
  {"category":"Betta","name":"Hell Boy Plakat Betta (M)","price":300,"inStock":true,"image":"/fancy-copper-red-hellboy-plakat-male-betta-fish-full-star-tail.png"},
  {"category":"Pleco","name":"L144 Super Red","price":340,"metadata":"3 to 3.5 cm","inStock":true,"image":"/FA-Fish-SuperRedPleco-M3W324_1200xL144 super red.png"},
  {"category":"Pleco","name":"L183 (2.5 cm)","price":799,"inStock":true,"image":"/pleco-WhiteSeamL183.jpg"},
  {"category":"Pleco","name":"L183 (3 to 3.5 cm)","price":1100,"inStock":true,"image":"/pleco-WhiteSeamL183.jpg"},
  {"category":"Pleco","name":"L183 (4 to 4.5 cm)","price":1600,"inStock":true,"image":"/pleco-WhiteSeamL183.jpg"},
  {"category":"Pleco","name":"L397","price":1800,"metadata":"4 to 4.5 cm","inStock":true,"image":"/1_L397AlenquerTigerPleco.png"},
  {"category":"Pleco","name":"L333","price":1800,"metadata":"3.5 to 4 cm","inStock":true},
  {"category":"Pleco","name":"L519","price":1600,"metadata":"3 to 3.2 cm","inStock":true,"image":"/l519_ancistrus_21_850-1.jpg"},
  {"category":"Pleco","name":"L236","price":2500,"metadata":"3 to 3.5 cm","inStock":true,"image":"/l236-cracked-zebra-pleco-a-grade-thin-line-5cm-1762676138.png"},
  {"category":"Pleco","name":"L471","price":1600,"metadata":"2.5 to 3 cm","inStock":true,"image":"/Hypancistruscontradens2.jpg.webp"},
  {"category":"Pleco","name":"Black Bristlenose","price":250,"metadata":"6 to 7 cm","inStock":true,"image":"/Bristlenose-Pleco-2-768x768.png"},
  {"category":"Pleco","name":"Albino Bristlenose Longfin","price":350,"metadata":"4 to 5 cm","inStock":true,"image":"/albino bristlenose Longfin.png"},
  {"category":"Pleco","name":"Black Bristlenose Longfin","price":350,"metadata":"4 to 5 cm","inStock":true,"image":"/Black-Longfin-Bushy-Nose-Pleco-L144A.jpg"},
  {"category":"Flowerhorn","name":"SRD Monster Cock","price":1550,"metadata":"4 to 5 inch","inStock":true,"image":"/blactigre veil oscar.jpg"},
  {"category":"Loach","name":"Kuhli Loach","price":70,"inStock":true,"image":"/Pangio-kuhlii-03-1024x574.jpg"},
  {"category":"Loach","name":"Borneo Loach","price":150,"inStock":true,"image":"/borneo Loach.png"},
  {"category":"Loach","name":"Hill Stream Loach","price":300,"inStock":true,"image":"/hillstream.png"},
  {"category":"Loach","name":"Yoyo Loach","price":70,"bulkPricing":"6 for 360","inStock":true,"image":"/yo-yo-loach-botia-almorhae-1749264752.png"},
  {"category":"Livebearers","name":"Orange Rice Fish","price":70,"bulkPricing":"720 dozen","inStock":true,"image":"/orange rice fish.jpg"},
  {"category":"Apistogramma","name":"Agassizii Double Red","price":350,"inStock":true,"image":"/Garnelio-Zierfisch-zwergbuntbarsch-apistogramma-agassizii-fire-red-dnz-paerchen.jpg"},
  {"category":"Livebearers","name":"Rainbow Kribensis","price":99,"metadata":"3.5 to 4 cm","inStock":true,"image":"/rainbow_kribensis_female_1.png"},
  {"category":"Livebearers","name":"Albino Kribensis","price":210,"metadata":"4 to 7 cm","inStock":true,"image":"/albino_kribensis.png"},
  {"category":"Goby","name":"Peacock Goby","price":300,"inStock":true,"image":"/Peacock-Gudgeon-2.jpg"},
  {"category":"Livebearers","name":"Albino Halfbeak","price":49,"inStock":true,"image":"/DERMOGENYS-PUSILLA-ALBINO.png"},
  {"category":"Rams","name":"Balloon German Rams","price":150,"inStock":true,"image":"/german-blue-ram-mikrogeophagus-ramirezi-4-5cm-1756089607.png"},
  {"category":"Rams","name":"Balloon Gold Rams","price":220,"inStock":true,"image":"/ballon gold ram.png"},
  {"category":"Rams","name":"German Veiltail Ram","price":299,"inStock":true,"image":"/MASJ_Shopify_Product-Pic_91cd0379-abc1-4d9c-a62f-a10cd4ec45e3.png"},
  {"category":"Rams","name":"Electric Blue Ram","price":249,"inStock":true,"image":"/electric-blue-ram-cichlid.jpg"},
  {"category":"Rams","name":"Bolivian Rams","price":160,"inStock":true,"image":"/german-blue-ram-mikrogeophagus-ramirezi-4-5cm-1756089607-1.png"},
  {"category":"Goby","name":"Tiger Goby","price":135,"inStock":true,"image":"/tiger-dwarf-goby-2_orig.jpg"},
  {"category":"Goby","name":"Blue Neon Goby","price":160,"inStock":true,"image":"/Blue-Neon-Goby-1000x1000__14563.jpg"},
  {"category":"Goby","name":"Red Papua Goby","price":180,"inStock":true,"image":"/redPapuaGoby1.png"},
  {"category":"Goby","name":"Astro Blue Goby","price":270,"inStock":true},
  {"category":"Goby","name":"Mini Bumble Bee Goby","price":49,"inStock":true,"image":"/Bumblebee-Goby-Fish-1536x960.jpeg"},
  {"category":"Algae Eaters","name":"Pea Puffer","price":25,"inStock":true,"image":"/pea-puffer-carinotetraodon-travancoricus.png"},
  {"category":"Algae Eaters","name":"Otocinclus","price":190,"inStock":true,"image":"/otocinclus-catfish.jpg"},
  {"category":"Algae Eaters","name":"Silver Hatchet","price":110,"inStock":true,"image":"/SilverHatchetfish.png"},
  {"category":"Catfish","name":"Thailand Glass Catfish","price":150,"bulkPricing":"6 pcs for 799","inStock":true,"image":"/glass-catfish-6.png"},
  {"category":"Catfish","name":"Petricola Catfish","price":250,"inStock":true,"image":"/Catfish-Petricola-Synodontis-petricola.jpg"},
  {"category":"Catfish","name":"Decorus Catfish","price":500,"inStock":true},
  {"category":"Catfish","name":"Royal Whiptail","price":399,"bulkPricing":"2 for 699","inStock":true,"image":"/Royal-Whiptail-Catfish-Sturisoma-panamense.jpg"},
  {"category":"Catfish","name":"Red Lizard Whiptail","price":349,"inStock":true,"image":"/red_lizard_whiptail_catfish.png"},
  {"category":"Killifish","name":"Nothobranchius Guentheri","price":369,"bulkPricing":"2 for 699","inStock":true,"image":"/redtail_notho_killifish.png"},
  {"category":"Killifish","name":"Clown Killi Fish","price":100,"bulkPricing":"2 for 179","inStock":true,"image":"/Clown-Killifish_1200x.png"},
  {"category":"Killifish","name":"Gardneri Killi Fish","price":160,"bulkPricing":"299 for 2 pcs","inStock":true,"image":"/Fundulopanchax-Gardneri-4-1024x683.jpg"},
  {"category":"Killifish","name":"Neon Yellow Panchax","price":90,"inStock":true,"image":"/Killifish-Gold-Panchax.png"},
  {"category":"Killifish","name":"Nothobranchius Rachovii Beira 98","price":450,"metadata":"Pair","inStock":true,"image":"/Nothobranchius-Rachovii-Beira-98.jpg"},
  {"category":"Killifish","name":"Nothobranchius eggersi TSTS 2012-17","price":490,"metadata":"Pair","inStock":true,"image":"/Nothobranchius-eggersi-TSTS-2012-17.jpg"},
  {"category":"Livebearers","name":"Mickey Mouse Platy","price":30,"bulkPricing":"4 for 100","inStock":true,"image":"/FA-Fish-SunburstMickeyPlaty-M4W224_1200x.png"},
  {"category":"Livebearers","name":"Sunset Platy","price":35,"bulkPricing":"4 for 120","inStock":true,"image":"/neon-sunset-platy-xiphophorus-maculatus-tank-bred-1763169456.png"},
  {"category":"Livebearers","name":"Tuxedo Platy","price":35,"bulkPricing":"4 for 120","inStock":true,"image":"/tuxedo.jpg"},
  {"category":"Livebearers","name":"Red Balloon Platy","price":45,"bulkPricing":"4 for 150","inStock":true,"image":"/red-balloon-platy-fish-1000x1000.png"},
  {"category":"Livebearers","name":"Black Moon Tail Molly","price":40,"bulkPricing":"4 for 140","inStock":true,"image":"/moon-tail-molly.png"},
  {"category":"Livebearers","name":"Platinum Blue Tail Balloon Molly (IMP)","price":140,"inStock":true,"image":"/27f3d6af2e08f56331eb6279139a051b--tropical-aquarium-tropical-fish.jpg"},
  {"category":"Livebearers","name":"Orange White Lyretail Balloon Molly","price":80,"inStock":true,"image":"/Balloon-Lyretail-Molly-2048x1365.jpg"},
  {"category":"Livebearers","name":"Mixed Molly Fish","price":40,"bulkPricing":"4 for 140","inStock":true,"image":"/Mixed-Molly-Fish.png"},
  {"category":"Livebearers","name":"Santa Claus Koi Swordtail","price":25,"inStock":true,"image":"/Santa-Claus-Koi-Swordtail_1200x.png"},
  {"category":"Livebearers","name":"Platinum Red Dumbo Ear (M/F)","price":100,"inStock":true,"image":"/Albino-full-red-HD-1.jpg"},
  {"category":"Livebearers","name":"Chilli Mosaic Guppy (M/F)","price":90,"inStock":true,"image":"/create-images-of-red-chilli-mosaic-guppy_53lmQxbaSqm7EC9k8ahkKg_27-vKj5xSIOgdw2oGCAocw.png"},
  {"category":"Livebearers","name":"Purple Berry Guppy (M/F)","price":90,"inStock":true,"image":"/GuppyPurpleBerryDragon-Single.png"},
  {"category":"Livebearers","name":"Blue Endler Guppy (Male Only)","price":80,"inStock":true,"image":"/Blue-Male-Endler-Guppy.png"},
  {"category":"Livebearers","name":"Red Endler Guppy (Male Only)","price":80,"inStock":true,"image":"/Poecilia-reticulata-Flamingo-rot-2.jpg"},
  {"category":"Livebearers","name":"Golden Endler Guppy (Male Only)","price":80,"inStock":true,"image":"/golden endler.png"},
  {"category":"Livebearers","name":"Tiger Endler (Male Only)","price":80,"inStock":true,"image":"/Tiger-Endler.jpg"},
  {"category":"Algae Eaters","name":"Anchor Catfish","price":30,"inStock":true,"image":"/anchor catfish"},
  {"category":"Snails","name":"Military Helmet Nerite Snail","price":100,"inStock":true,"image":"/military helmet nerite snail.png"},
  {"category":"Snails","name":"Killer Snail","price":50,"bulkPricing":"Buy 3 Get 1 Free","inStock":true,"image":"/orange posco snail.png"},
  {"category":"Snails","name":"Red Spotted Nerite Snail","price":100,"inStock":true,"image":"/Red-Spotted-Nerite-Snail__52806-1.jpg"},
  {"category":"Snails","name":"Assorted Horn Nerite Snail","price":100,"inStock":true,"image":"/assorted horn nerite snail.png"},
  {"category":"Snails","name":"Batman Snail","price":100,"inStock":true,"image":"/batman-nerite-snail-5022024.png"},
  {"category":"Rasbora","name":"Emerald Dwarf Rasbora","price":110,"bulkPricing":"999 dozen","inStock":true,"image":"/Microdevario-kubotai__38433.jpg"},
  {"category":"Rasbora","name":"Harlequin Rasbora","price":60,"bulkPricing":"499 dozen","inStock":true},
  {"category":"Rasbora","name":"Hengeli Rasbora","price":60,"bulkPricing":"499 dozen","inStock":true,"image":"/RASBORA-GLOWLIGHT-SWIFT-Trigonostigma-hengeli.jpg"},
  {"category":"Rasbora","name":"Strawberry Rasbora","price":60,"bulkPricing":"550 dozen","inStock":true,"image":"/boraras-naevus-strawberry-rasbora-5.png"},
  {"category":"Rasbora","name":"Dwarf Rasbora","price":50,"bulkPricing":"480 dozen","inStock":true},
  {"category":"Rasbora","name":"Galaxy Rasbora","price":100,"bulkPricing":"999 dozen","inStock":true,"image":"/celestial-pearl-danio-galaxy-rasbora-fish.jpg"},
  {"category":"Rasbora","name":"Sawbwa Rasbora","price":90,"bulkPricing":"899 dozen","inStock":true,"image":"/rasbora_sawbwa_macho_3_a_4_cm_sawbwa_resplendens_381_1_434773d69df10c15d86d8e5f09bbb163.webp"},
  {"category":"Rasbora","name":"Least Rasbora","price":60,"bulkPricing":"550 dozen","inStock":true,"image":"/Boraras-uropthalmoides-cover-least-rasbora.png"},
  {"category":"Rasbora","name":"Merah Rasbora","price":60,"bulkPricing":"550 dozen","inStock":true,"image":"/MerahRasbora_1200x.png"},
  {"category":"Rasbora","name":"Red Tail Rasbora","price":40,"bulkPricing":"440 dozen","inStock":true,"image":"/red tailrasbora.png"},
  {"category":"Rasbora","name":"Black Scissortail Rasbora","price":50,"bulkPricing":"500 dozen","inStock":true,"image":"/scissortail-rasbora.jpg"},
  {"category":"Tetra","name":"Green Neon Tetra","price":75,"bulkPricing":"850 dozen","inStock":true,"image":"/green-neon-tetra.jpg"},
  {"category":"Tetra","name":"Diamond Tetra","price":60,"bulkPricing":"699 dozen","inStock":true,"image":"/diamond-tetra-edited.png"},
  {"category":"Tetra","name":"Neon Tetra","price":20,"bulkPricing":"200 dozen","inStock":true,"image":"/neon-tetra.jpg"},
  {"category":"Tetra","name":"Glass Bloodfin Tetra","price":30,"bulkPricing":"300 dozen","inStock":true,"image":"/tetra-shutterstock_231359437-scaled.jpg"},
  {"category":"Tetra","name":"Glowlight Tetra","price":40,"bulkPricing":"400 dozen","inStock":true,"image":"/Glowlight-Tetra-2048x1217.jpeg"},
  {"category":"Tetra","name":"Albino Glowlight Tetra","price":40,"bulkPricing":"400 dozen","inStock":true,"image":"/albino glowlight tetra.jpg"},
  {"category":"Tetra","name":"Black Neon Tetra","price":30,"bulkPricing":"300 dozen","inStock":true,"image":"/black-neon-tetra-6.png"},
  {"category":"Tetra","name":"Rummy Nose Tetra","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/Rummy-Nose-Tetra-1536x1024.jpeg"},
  {"category":"Tetra","name":"Brilliant Rummy Nose","price":90,"bulkPricing":"799 dozen","inStock":true},
  {"category":"Tetra","name":"Ember Tetra (IMP)","price":40,"bulkPricing":"399 dozen","inStock":true,"image":"/hyphessobrycon-amandae-1.jpg"},
  {"category":"Tetra","name":"Cardinal Tetra M","price":50,"bulkPricing":"500 dozen","inStock":true,"image":"/Paracheirodon-axelrodi-11.jpg"},
  {"category":"Tetra","name":"Cardinal Tetra XL","price":90,"bulkPricing":"900 dozen","inStock":true,"image":"/Paracheirodon-axelrodi-11.jpg"},
  {"category":"Tetra","name":"Rosy Fin Tetra","price":40,"bulkPricing":"400 dozen","inStock":true,"image":"/tetra-rose-white-fin-hyphessobrycon-bentosi-white-fin.jpg"},
  {"category":"Tetra","name":"Costa Tetra","price":40,"bulkPricing":"400 dozen","inStock":true,"image":"/costa tetra.jpg"},
  {"category":"Tetra","name":"Albino Pristella Tetra","price":30,"bulkPricing":"299 dozen","inStock":true,"image":"/albino pristella.png"},
  {"category":"Tetra","name":"Black Palmeri Tetra","price":50,"bulkPricing":"550 dozen","inStock":true,"image":"/black palmeri tetra.png"},
  {"category":"Tetra","name":"Black Phantom Tetra","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/Black-Phantom-Tetra-1536x1024.jpeg"},
  {"category":"Tetra","name":"Yellow Phantom Tetra","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/Tetra-Phantom-Yellow.png"},
  {"category":"Tetra","name":"Columbian Tetra","price":40,"bulkPricing":"400 dozen","inStock":true,"image":"/Colombian-Tetra-Hyphessobrycon-columbianus-Pair.jpg"},
  {"category":"Tetra","name":"Purple Emperor Tetra","price":50,"bulkPricing":"500 dozen","inStock":true,"image":"/Albino-Emperor-Tetra-3_1024x1024.png"},
  {"category":"Tetra","name":"Balloon Hockey Stick Tetra","price":80,"bulkPricing":"799 dozen","inStock":true,"image":"/hockey-stick-tetra-2-Shrimplovers.jpg"},
  {"category":"Tetra","name":"Veiltail Surfi Tetra","price":90,"bulkPricing":"799 dozen","inStock":true,"image":"/veiltail serpae.png"},
  {"category":"Tetra","name":"Emperor Tetra","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/nematobrycon-palmeri.jpg"},
  {"category":"Tetra","name":"Rathbuni Tetra","price":50,"bulkPricing":"540 dozen","inStock":true,"image":"/Tetra-Rathbuni-Bloodfin.png"},
  {"category":"Tetra","name":"Lemon Tetra","price":30,"bulkPricing":"300 dozen","inStock":true,"image":"/Albino-Lemon-Tetra-Hyphessobrycon-Pulchripinnis-2.png"},
  {"category":"Tetra","name":"Red Pencil Tetra","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/Pencilfish-Dwarf-Coral-Red.png"},
  {"category":"Tetra","name":"Golden Pencil Tetra","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/golden-pencilfish-nannostomus-beckfordi-imported-1-fish-1756089607.png"},
  {"category":"Tetra","name":"Congo Tetra","price":180,"bulkPricing":"6 for 990","inStock":true,"image":"/Blauer-Kongosalmler2-72-1166x800.jpg"},
  {"category":"Tetra","name":"Albino Congo Tetra","price":190,"bulkPricing":"1990 dozen","inStock":true,"image":"/Albino-Congo-Tetra-Phenacogrammus-interruptus-.png"},
  {"category":"Tetra","name":"Golden Mountain Minnow","price":25,"bulkPricing":"200 dozen","inStock":true,"image":"/WhiteCloudMinnow.png"},
  {"category":"Tetra","name":"Black Mountain Minnow","price":25,"bulkPricing":"200 dozen","inStock":true,"image":"/black mountain minnow.png"},
  {"category":"Rainbow","name":"Neon Rainbow","price":50,"bulkPricing":"499 dozen","inStock":true,"image":"/Dwarf-Neon-Rainbowfish-2048x1365.jpeg"},
  {"category":"Rainbow","name":"Threadfin Rainbow","price":80,"bulkPricing":"899 dozen","inStock":true},
  {"category":"Rainbow","name":"Gertrude's Rainbow Fish","price":80,"bulkPricing":"799 dozen","inStock":true,"image":"/gertrude rainbowfish.jpg"},
  {"category":"Rainbow","name":"Forktail Rainbow","price":90,"bulkPricing":"899 dozen","inStock":true,"image":"/forktail-blue-eye-rainbow-fish-5.png"},
  {"category":"Rainbow","name":"Red Rainbow","price":99,"bulkPricing":"12 for 999","inStock":true,"image":"/red rainbow.png"},
  {"category":"Rainbow","name":"Blue Rainbow","price":180,"bulkPricing":"6 for 960","inStock":true,"image":"/blue-rainbow-melanotaenia-lacustris-1749210630.png"},
  {"category":"Rainbow","name":"Boesemani Rainbow","price":120,"inStock":true,"image":"/Bosemanirainbow.png"},
  {"category":"Rainbow","name":"Ivantsoffi Rainbow","price":95,"inStock":true,"image":"/ivantsoffi rainbow.png"},
  {"category":"Rainbow","name":"Inornata Rainbow","price":110,"inStock":true,"image":"/Rainbow-Inornata.png"},
  {"category":"Rainbow","name":"Red Paskai Blue Eye","price":110,"inStock":true,"image":"/red paskai blue eye.png"},
  {"category":"Algae Eaters","name":"Siamese Algae Eater","price":50,"inStock":true,"image":"/Siamese-Algae-Eater.png"},
  {"category":"Algae Eaters","name":"Golden Algae Eater","price":50,"inStock":true,"image":"/golden-algae-eater.webp"},
  {"category":"Algae Eaters","name":"True Flying Fox","price":80,"inStock":true,"image":"/570-flying-fox.png"},
  {"category":"Algae Eaters","name":"Panda Garra","price":180,"bulkPricing":"2 for 320","inStock":true,"image":"/Panda-Garra_1200x.png"},
  {"category":"Danio","name":"Leopard Zebra Danio","price":45,"bulkPricing":"450 dozen","inStock":true,"image":"/leopard zebra danio.png"},
  {"category":"Danio","name":"Neon Danio","price":45,"bulkPricing":"450 dozen","inStock":true,"image":"/neon danio.png"},
  {"category":"Danio","name":"Neon Veiltail Danio","price":55,"bulkPricing":"550 dozen","inStock":true,"image":"/neon veitail danio.png"},
  {"category":"Danio","name":"Orange Finned Danio","price":60,"bulkPricing":"600 dozen","inStock":true,"image":"/Orange-Finned-Danio_1200x.png"},
  {"category":"Danio","name":"Zebra Danio","price":35,"bulkPricing":"350 dozen","inStock":true,"image":"/zebra-danio4.png"},

  /* New products matching uploaded image files */
  {"category":"Snails","name":"Batik Nerite Snail","price":100,"inStock":true,"image":"/FA-Snail-BatikNerite-M2W224-2_1200x.png"},
  {"category":"Snails","name":"Spotted Tiger Nerite Snail","price":100,"inStock":true,"image":"/algae-eater-spotted-tiger-nerite-snail-1749264726.png"},
  {"category":"Snails","name":"Zebra Nerite Snail","price":100,"inStock":true,"image":"/Neritina-sp.-Zebra__19093.png"},
  {"category":"Shrimps","name":"Black Rili Shrimp","price":60,"inStock":true,"image":"/black rilli shrimp.png"},
  {"category":"Shrimps","name":"Black Shrimp","price":60,"inStock":true,"image":"/blackshrimp_1200x1200.png"},
  {"category":"Livebearers","name":"Black Tiger Badis","price":120,"inStock":true,"image":"/blacktiger badis.png"},
  {"category":"Livebearers","name":"Scarlet Badis","price":90,"inStock":true,"image":"/scarlet-badis-2048x1365.jpeg"},
  {"category":"Livebearers","name":"Blue Badis","price":90,"inStock":true,"image":"/CoburgAquarium1400x1000BlueBadis.webp"},
  {"category":"Catfish","name":"Bumblebee Catfish","price":150,"inStock":true,"image":"/bumbblebee catfish.jpg"},
  {"category":"Catfish","name":"Dwarf Borneo Bumblebee Catfish","price":180,"inStock":true,"image":"/dwarf-borneo-bumblebee-catfish-pseudomystus-funebris-1745584696.jpg"},
  {"category":"Livebearers","name":"Daisy's Rice Fish","price":80,"inStock":true,"image":"/daisy rice fish.jpg"},
  {"category":"Livebearers","name":"Platinum Medaka Rice Fish","price":80,"inStock":true,"image":"/570-platinum-medaka-rice-fish.png"},
  {"category":"Livebearers","name":"Blue Rice Fish","price":80,"inStock":true,"image":"/blue_ricefish_oryzias_woworae_7161_1_4c523a56ab226262db73f709d8875d68.png"},
  {"category":"Livebearers","name":"Black Rice Fish","price":80,"inStock":true,"image":"/Black-Rice-Fish.jpg"},
  {"category":"Apistogramma","name":"Apistogramma Cacatuoides Orange","price":380,"inStock":true,"image":"/Apistogramma-cacatuoides-Orange__25670.jpg"},
  {"category":"Apistogramma","name":"Apistogramma Panduro","price":390,"inStock":true,"image":"/Apistogramma_panduro_Female_1.jpg"},
  {"category":"Apistogramma","name":"Gold Apistogramma","price":350,"inStock":true,"image":"/Gold-Apisto.jpg"},
  {"category":"Apistogramma","name":"Triple Red Cockatoo Apistogramma","price":390,"inStock":true,"image":"/Triple-Red-Cockatoo-Dwarf-Cichlid-3_1024x1024.png"},
  {"category":"Tetra","name":"Black Diamond Neon Tetra","price":60,"inStock":true,"image":"/Black-Diamond-Neon-Tetra-3.png"},
  {"category":"Corydoras","name":"Green Laser Cory","price":240,"inStock":true,"image":"/Green-Laser-Corydoras-SP-CW009.png"},
  {"category":"Corydoras","name":"Long Fin Albino Cory","price":150,"inStock":true,"image":"/Long-Fin-Albino-Cory-Aneus.png"},
  {"category":"Corydoras","name":"Longfin Panda Cory","price":180,"inStock":true,"image":"/Longfin-Panda-Corydora-5_1024x1024.png"},
  {"category":"Corydoras","name":"Black Venezuela Cory","price":220,"inStock":true,"image":"/black venezuela cory.png"},
  {"category":"Corydoras","name":"Rabauti Cory","price":180,"inStock":true,"image":"/Rabauti-Cory-Catfish.jpg"},
  {"category":"Corydoras","name":"Albino Sterbai Cory","price":190,"inStock":true,"image":"/albino sterbai cory.png"},
  {"category":"Livebearers","name":"Platinum Red Tail Guppy","price":90,"inStock":true,"image":"/FA-Fish-DEPlatinumRedTailGuppy-M2W224_1200x.webp"},
  {"category":"Tetra","name":"Ornate White Fin Tetra","price":50,"inStock":true,"image":"/Tetra-White-Fin-Ornate.jpg"},
  {"category":"Livebearers","name":"Black Tiger Oscar","price":250,"inStock":true,"image":"/black tiger oscar.jpg"},
  {"category":"Livebearers","name":"Albino Oscar","price":250,"inStock":true,"image":"/Albino-Oscar-1536x1024.jpg"},
  {"category":"Loach","name":"Blue Botia Loach","price":120,"inStock":true,"image":"/blue botia loach.png"},

  /* Aquatic Plants */
  {"category":"Plants","name":"Bucephalandra \"Kedagang\"","price":450,"metadata":"Clump","inStock":true},
  {"category":"Plants","name":"Anubias Nana Petite","price":180,"metadata":"Potted","inStock":true},
  {"category":"Plants","name":"Micranthemum \"Monte Carlo\"","price":150,"metadata":"Tissue Culture","inStock":true},
  {"category":"Plants","name":"Java Fern \"Windelov\"","price":200,"metadata":"Rhizome","inStock":true},
  {"category":"Plants","name":"Ludwigia Pantanal","price":350,"metadata":"3 Stems","inStock":true},
  {"category":"Plants","name":"Fissidens Fontanus (Phoenix Moss)","price":250,"metadata":"Mesh Pad","inStock":true},

  /* Equipment & Tech */
  {"category":"Equipment","name":"Premium Ultra-Clear Rimless Tank (ADA Style)","price":4200,"metadata":"45x30x30cm (40L)","inStock":true},
  {"category":"Equipment","name":"Spectra RGB+W Smart LED Controller","price":6800,"metadata":"60cm / APP Control","inStock":true},
  {"category":"Equipment","name":"Crystal Canister Filter Pro","price":3900,"metadata":"800 L/H","inStock":true},
  {"category":"Equipment","name":"Professional Dual-Gauge CO2 Regulator","price":5200,"metadata":"Solenoid 12v","inStock":true},

  /* Brand Merchandise */
  {"category":"Merchandise","name":"Scaper Tool Set (Black Carbon)","price":1499,"metadata":"Pro Scaping Kit","inStock":true,"description":"Aesthetic matte black carbon steel curved tweezers, sand flattener, and spring scissors in a protective leather roll pouch.","images":["https://images.unsplash.com/photo-1516541196182-6bdb0516ed27?auto=format&fit=crop&w=800&q=80"]},
  {"category":"Merchandise","name":"Origin Premium Heavyweight Tee","price":899,"metadata":"240GSM Cotton Apparel","inStock":true,"sizes":["S","M","L","XL"],"description":"Ultra-soft 240GSM combed cotton tee screen-printed with the iconic geometric HS Aquatics emblem. Pre-shrunk luxury fit.","images":["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"]},
  {"category":"Merchandise","name":"Aquascaper Pro Hoodie (Deep Navy)","price":1799,"metadata":"Heavy Fleece Winterwear","inStock":true,"sizes":["S","M","L","XL"],"description":"Heavyweight 380GSM fleece hooded sweatshirt featuring embroidered HS Aquatics botanical crest and kangaroo pocket.","images":["https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80"]},
  {"category":"Merchandise","name":"Aquatic Precision Curved Tweezers","price":599,"metadata":"30cm Surgical Steel","inStock":true,"description":"Ultra-fine precision tip curved planting tweezers made of surgical grade anti-corrosion stainless steel.","images":["https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80"]}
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
  const images = (item as any).images || (item.image ? [item.image] : []);
  const sizes = (item as any).sizes || (item.category === 'Merchandise' && (item.name.toLowerCase().includes('tee') || item.name.toLowerCase().includes('hoodie') || item.name.toLowerCase().includes('shirt')) ? ['S', 'M', 'L', 'XL'] : undefined);

  return {
    id: generateId(item.category, item.name),
    category: item.category,
    name: item.name,
    price: item.price,
    offerPrice: item.offerPrice,
    inStock: item.inStock !== false,
    metadata: item.metadata,
    size: item.metadata,
    sizes: sizes,
    description: (item as any).description,
    bulkPricing: parseBulkPricing(item.price, item.bulkPricing),
    image: images[0] || item.image || '',
    images: images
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

export function calculateBulkPrice(
  item: CatalogItem,
  quantity: number,
  globalBulkDiscountsEnabled: boolean = true
): number {
  if (!item) return 0;

  const offerPriceNum = typeof item.offerPrice === 'number'
    ? item.offerPrice
    : (typeof item.offerPrice === 'string' && (item.offerPrice as string) !== '' && !isNaN(Number(item.offerPrice)) ? Number(item.offerPrice) : null);

  const effectiveUnit = (offerPriceNum !== null && offerPriceNum > 0 && offerPriceNum < item.price) ? offerPriceNum : item.price;

  // 1. Dynamic Flat-Amount "Buy in Bulk" discount check (Requires BOTH global master switch AND individual product hasBulkDiscount)
  if (
    globalBulkDiscountsEnabled &&
    item.hasBulkDiscount
  ) {
    const bQty = item.bulkQuantity && Number(item.bulkQuantity) > 0 ? Number(item.bulkQuantity) : 12;
    
    // Resolve flat discount amount (fallback to bulkDiscountAmount or ₹500 default or legacy percentage conversion)
    let flatDiscount = 0;
    if (item.discountAmount !== undefined && item.discountAmount !== null && Number(item.discountAmount) > 0) {
      flatDiscount = Number(item.discountAmount);
    } else if (item.bulkDiscountAmount !== undefined && item.bulkDiscountAmount !== null && Number(item.bulkDiscountAmount) > 0) {
      flatDiscount = Number(item.bulkDiscountAmount);
    } else if (item.bulkDiscountPercentage && Number(item.bulkDiscountPercentage) > 0) {
      flatDiscount = Math.round((effectiveUnit * Number(item.bulkDiscountPercentage)) / 100);
    }

    if (quantity >= bQty && flatDiscount > 0) {
      // Crucial Guardrail: Math.max(0, price - discountAmount) ensures unit price never drops below 0
      const discountedUnit = Math.max(0, effectiveUnit - flatDiscount);
      return discountedUnit * quantity;
    }
  }

  // 2. Legacy / fixed bulkPricing check
  if (!item.bulkPricing || quantity < item.bulkPricing.quantity) {
    return effectiveUnit * quantity;
  }
  
  // Apply bulk pricing
  const bulkQty = item.bulkPricing.quantity;
  const bulkPrice = item.bulkPricing.price;
  
  const bulkBatches = Math.floor(quantity / bulkQty);
  const remaining = quantity % bulkQty;
  
  return (bulkBatches * bulkPrice) + (remaining * effectiveUnit);
}

export const DEFAULT_PRODUCT_IMAGE = '/aquatic.png';

export function extractSizeLabel(sizeItem: any): string {
  if (sizeItem === undefined || sizeItem === null) return '';
  if (typeof sizeItem === 'string') return sizeItem.trim();
  if (typeof sizeItem === 'number') return String(sizeItem).trim();
  if (typeof sizeItem === 'object') {
    const val = sizeItem.size ?? sizeItem.name ?? sizeItem.label ?? sizeItem.value ?? sizeItem.title ?? sizeItem.variant ?? sizeItem.sizeName;
    if (val !== undefined && val !== null) {
      if (typeof val === 'string') return val.trim();
      if (typeof val === 'number') return String(val).trim();
    }
  }
  return '';
}

export function parseAvailableSizes(sizes: any, category?: string, name?: string): string[] {
  if (Array.isArray(sizes) && sizes.length > 0) {
    const parsed = sizes
      .map((s) => extractSizeLabel(s))
      .filter((s): s is string => typeof s === 'string' && s.length > 0);
    if (parsed.length > 0) return parsed;
  }
  if (typeof sizes === 'string' && sizes.trim()) {
    const parsed = sizes
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (parsed.length > 0) return parsed;
  }
  const isMerchandise = (category || '').toLowerCase() === 'merchandise';
  const isApparelName = name ? (name.toLowerCase().includes('tee') || name.toLowerCase().includes('hoodie') || name.toLowerCase().includes('shirt') || name.toLowerCase().includes('apparel')) : false;
  if (isMerchandise || isApparelName) {
    return ['S', 'M', 'L', 'XL'];
  }
  return [];
}

/**
 * Normalizes any raw database/API document into a clean, strictly typed CatalogItem
 * ensuring valid numbers, initialized arrays, and resilient fallbacks.
 */
export function normalizeProduct(raw: any, indexFallback = 0): CatalogItem {
  if (!raw || typeof raw !== 'object') {
    return {
      id: `invalid_${indexFallback}`,
      name: 'Unknown Specimen',
      category: 'Fish',
      categories: ['Fish'],
      price: 0,
      inStock: false,
      stockQuantity: 0,
      image: DEFAULT_PRODUCT_IMAGE,
      imageUrl: DEFAULT_PRODUCT_IMAGE,
      images: [DEFAULT_PRODUCT_IMAGE],
      sizes: [],
      metadata: '',
      description: 'Aquatic specimen from HS Aquatics.',
      careGuide: '',
      shippingPolicy: '',
    };
  }

  const id = String(raw.id || raw._id || raw.docId || `prod_${indexFallback}`).trim();
  const name = String(raw.name || raw.title || raw.productName || 'Unknown Specimen').trim();

  // Force price to be a valid positive number
  const rawPrice = raw.price;
  const numPrice = typeof rawPrice === 'number' ? rawPrice : (rawPrice !== undefined && rawPrice !== null && rawPrice !== '' ? Number(rawPrice) : 0);
  const price = (!isNaN(numPrice) && numPrice > 0) ? numPrice : 0;

  // Normalize offer price
  const rawOffer = raw.offerPrice;
  const numOffer = typeof rawOffer === 'number' ? rawOffer : (rawOffer !== undefined && rawOffer !== null && rawOffer !== '' ? Number(rawOffer) : undefined);
  const offerPrice = (numOffer !== undefined && !isNaN(numOffer) && numOffer > 0 && numOffer < price) ? numOffer : undefined;

  // Categories & category
  const rawCats: string[] = Array.isArray(raw.categories) && raw.categories.length > 0
    ? raw.categories.map((c: any) => (typeof c === 'string' ? c.trim() : String(c).trim())).filter(Boolean)
    : (raw.category ? [String(raw.category).trim()] : ['Fish']);
  const category = (raw.category && typeof raw.category === 'string' && raw.category.trim()) || rawCats[0] || 'Fish';
  const categories = rawCats.length > 0 ? rawCats : [category];

  // Image extraction & safe default
  const extractImageString = (source: any): string => {
    if (!source) return '';
    if (typeof source === 'string' && source.trim()) return source.trim();
    if (typeof source === 'object') {
      const url = source.url || source.src || source.imageUrl || source.image;
      if (typeof url === 'string' && url.trim()) return url.trim();
    }
    return '';
  };

  let resolvedImage = extractImageString(raw.imageUrl) ||
    extractImageString(raw.image) ||
    extractImageString(raw.specimenImage);

  if (!resolvedImage && Array.isArray(raw.images) && raw.images.length > 0) {
    resolvedImage = extractImageString(raw.images[0]);
  }
  if (!resolvedImage && Array.isArray(raw.gallery) && raw.gallery.length > 0) {
    resolvedImage = extractImageString(raw.gallery[0]);
  }

  const finalImage = resolvedImage || DEFAULT_PRODUCT_IMAGE;

  const rawImagesList: any[] = Array.isArray(raw.images) && raw.images.length > 0
    ? raw.images
    : (Array.isArray(raw.gallery) && raw.gallery.length > 0 ? raw.gallery : (finalImage ? [finalImage] : []));

  const images = rawImagesList
    .map((img: any) => extractImageString(img))
    .filter(Boolean);

  if (images.length === 0 && finalImage) {
    images.push(finalImage);
  }

  // Sizes normalization
  const isMerchandise = category.toLowerCase() === 'merchandise';
  const isApparelName = name.toLowerCase().includes('tee') || name.toLowerCase().includes('hoodie') || name.toLowerCase().includes('shirt') || name.toLowerCase().includes('apparel');
  
  let sizes: any[] = [];
  if (Array.isArray(raw.sizes) && raw.sizes.length > 0) {
    sizes = raw.sizes;
  } else if (typeof raw.sizes === 'string' && raw.sizes.trim()) {
    sizes = raw.sizes.split(',').map((s: string) => s.trim()).filter(Boolean);
  } else if (isMerchandise || isApparelName) {
    sizes = ['S', 'M', 'L', 'XL'];
  }

  // Stock
  const stockQuantity = raw.stockQuantity !== undefined && raw.stockQuantity !== null && !isNaN(Number(raw.stockQuantity))
    ? Number(raw.stockQuantity)
    : (raw.inStock === false ? 0 : 15);
  const inStock = raw.inStock !== undefined ? Boolean(raw.inStock) && stockQuantity > 0 : stockQuantity > 0;

  // Metadata / scientific name
  const metadata = String(raw.metadata || raw.size || raw.scientificName || '').trim();
  const size = metadata;

  // Bulk pricing & discount fields
  const hasBulkDiscount = Boolean(raw.hasBulkDiscount);
  const bulkQuantity = raw.bulkQuantity !== undefined && raw.bulkQuantity !== null && raw.bulkQuantity !== '' && !isNaN(Number(raw.bulkQuantity))
    ? Number(raw.bulkQuantity)
    : undefined;
  
  const discountAmount = raw.discountAmount !== undefined && raw.discountAmount !== null && raw.discountAmount !== '' && !isNaN(Number(raw.discountAmount))
    ? Number(raw.discountAmount)
    : (raw.bulkDiscountAmount !== undefined && raw.bulkDiscountAmount !== null && raw.bulkDiscountAmount !== '' && !isNaN(Number(raw.bulkDiscountAmount)) ? Number(raw.bulkDiscountAmount) : undefined);

  const bulkDiscountAmount = raw.bulkDiscountAmount !== undefined && raw.bulkDiscountAmount !== null && raw.bulkDiscountAmount !== '' && !isNaN(Number(raw.bulkDiscountAmount))
    ? Number(raw.bulkDiscountAmount)
    : discountAmount;

  const bulkDiscountPercentage = raw.bulkDiscountPercentage !== undefined && raw.bulkDiscountPercentage !== null && raw.bulkDiscountPercentage !== '' && !isNaN(Number(raw.bulkDiscountPercentage))
    ? Number(raw.bulkDiscountPercentage)
    : undefined;

  return {
    ...raw,
    id,
    _id: id,
    name,
    title: name,
    category,
    categories,
    price,
    offerPrice,
    inStock,
    stockQuantity,
    size,
    sizes,
    metadata,
    image: finalImage,
    imageUrl: finalImage,
    images: images.length > 0 ? images : [finalImage],
    description: raw.description || `A premium ${name} specimen from HS Aquatics.`,
    careGuide: raw.careGuide || '',
    shippingPolicy: raw.shippingPolicy || '',
    liveArrivalGuarantee: raw.liveArrivalGuarantee !== undefined ? Boolean(raw.liveArrivalGuarantee) : (category !== 'Equipment'),
    hasBulkDiscount,
    bulkQuantity,
    discountAmount,
    bulkDiscountAmount,
    bulkDiscountPercentage,
  };
}

/**
 * Strict 'Junk' filter to drop absolute ghost/dummy records.
 * An item is valid ONLY if it has:
 * - A valid, non-empty ID
 * - A valid, non-empty Name
 * - A price strictly greater than 0
 * - Not marked as deleted
 */
export function isValidProduct(item: any): boolean {
  if (!item || typeof item !== 'object') return false;
  if (item._deleted || item.isDeleted) return false;
  
  const id = item.id || item._id;
  if (!id || typeof id !== 'string' || id.trim().length === 0) return false;
  
  const name = item.name || item.title || item.productName;
  if (!name || typeof name !== 'string' || name.trim().length === 0) return false;

  const price = typeof item.price === 'number' ? item.price : Number(item.price);
  if (isNaN(price) || price <= 0) return false;

  return true;
}

/**
 * Normalizes a list of raw documents and filters out any junk records.
 */
export function filterAndNormalizeProducts(rawList: any[]): CatalogItem[] {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((raw, idx) => normalizeProduct(raw, idx))
    .filter(isValidProduct);
}
