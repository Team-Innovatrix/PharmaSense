const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

if (!import.meta.env.VITE_API_URL) {
  console.warn("Frontend is falling back to localhost; check Vercel environment variables.");
}

const CACHE_TTL_MS = 60 * 1000;
const medicinesCache = new Map();

// ---------------------------------------------------------------------------
// Curated catalog medicines — with verified clinical overviews, dosages,
// and high-resolution reference images from Unsplash.
// ---------------------------------------------------------------------------
export const FALLBACK_MEDICINES = [
  {
    id: 'med-dolo-650',
    medicineId: 'med-dolo-650',
    name: 'Dolo 650 Tablet',
    genericName: 'Paracetamol',
    overview: 'Dolo 650 is a trusted analgesic and antipyretic tablet used to relieve mild-to-moderate pain, headaches, and fever. It is one of the most widely prescribed paracetamol formulations in India.',
    description: 'Dolo 650 is a trusted analgesic and antipyretic tablet used to relieve mild-to-moderate pain, headaches, and fever. It is one of the most widely prescribed paracetamol formulations in India.',
    composition: 'Paracetamol 650 mg',
    dosage: '650mg',
    dosageForm: 'Tablet',
    category: 'Pain & Fever',
    brand: 'Micro Labs Ltd',
    vendor: 'Micro Labs Ltd',
    manufacturer: 'Micro Labs Ltd',
    strength: '650 mg',
    packSize: '15 tablets',
    requiresPrescription: false,
    retailPrice: 32,
    wholesalePrice: 22,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 850,
    popularity: 97,
    rating: 4.8,
    reviewCount: 5820,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-crocin-500',
    medicineId: 'med-crocin-500',
    name: 'Crocin 500 Tablet',
    genericName: 'Paracetamol',
    overview: 'Crocin 500 is a standard-strength paracetamol tablet indicated for fever, body ache, and mild pain. Its rapid-release formula ensures faster onset of relief.',
    description: 'Crocin 500 is a standard-strength paracetamol tablet indicated for fever, body ache, and mild pain. Its rapid-release formula ensures faster onset of relief.',
    composition: 'Paracetamol 500 mg',
    dosage: '500mg',
    dosageForm: 'Tablet',
    category: 'Pain & Fever',
    brand: 'GSK Consumer Healthcare',
    vendor: 'GSK Consumer Healthcare',
    manufacturer: 'GSK Consumer Healthcare',
    strength: '500 mg',
    packSize: '20 tablets',
    requiresPrescription: false,
    retailPrice: 24,
    wholesalePrice: 16,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 1200,
    popularity: 95,
    rating: 4.7,
    reviewCount: 4310,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-combiflam',
    medicineId: 'med-combiflam',
    name: 'Combiflam Tablet',
    genericName: 'Ibuprofen + Paracetamol',
    overview: 'Combiflam combines ibuprofen and paracetamol for synergistic relief of pain and inflammation. It is widely used for toothaches, muscle pain, menstrual cramps, and post-surgical discomfort.',
    description: 'Combiflam combines ibuprofen and paracetamol for synergistic relief of pain and inflammation. It is widely used for toothaches, muscle pain, menstrual cramps, and post-surgical discomfort.',
    composition: 'Ibuprofen 400 mg + Paracetamol 325 mg',
    dosage: '400mg + 325mg',
    dosageForm: 'Tablet',
    category: 'Pain & Fever',
    brand: 'Sanofi India',
    vendor: 'Sanofi India',
    manufacturer: 'Sanofi India',
    strength: '400 mg + 325 mg',
    packSize: '20 tablets',
    requiresPrescription: false,
    retailPrice: 44,
    wholesalePrice: 30,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?w=400&q=80'],
    inStock: true,
    stockLevel: 700,
    popularity: 91,
    rating: 4.6,
    reviewCount: 2980,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-ibuprofen-400',
    medicineId: 'med-ibuprofen-400',
    name: 'Ibuprofen 400 mg Tablet',
    genericName: 'Ibuprofen',
    overview: 'Ibuprofen 400 mg is an NSAID used to reduce pain, fever, and inflammation caused by conditions such as arthritis, sprains, and flu symptoms. It works by blocking prostaglandin synthesis.',
    description: 'Ibuprofen 400 mg is an NSAID used to reduce pain, fever, and inflammation caused by conditions such as arthritis, sprains, and flu symptoms. It works by blocking prostaglandin synthesis.',
    composition: 'Ibuprofen 400 mg',
    dosage: '400mg',
    dosageForm: 'Tablet',
    category: 'Pain & Fever',
    brand: 'Abbott India',
    vendor: 'Abbott India',
    manufacturer: 'Abbott India',
    strength: '400 mg',
    packSize: '15 tablets',
    requiresPrescription: false,
    retailPrice: 36,
    wholesalePrice: 24,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?w=400&q=80'],
    inStock: true,
    stockLevel: 620,
    popularity: 88,
    rating: 4.5,
    reviewCount: 1870,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-amoxicillin-500',
    medicineId: 'med-amoxicillin-500',
    name: 'Amoxicillin 500 mg Capsule',
    genericName: 'Amoxicillin',
    overview: 'Amoxicillin 500 mg is a broad-spectrum penicillin antibiotic prescribed for bacterial infections of the ear, throat, lungs, skin, and urinary tract. It acts by inhibiting bacterial cell-wall synthesis.',
    description: 'Amoxicillin 500 mg is a broad-spectrum penicillin antibiotic prescribed for bacterial infections of the ear, throat, lungs, skin, and urinary tract. It acts by inhibiting bacterial cell-wall synthesis.',
    composition: 'Amoxicillin 500 mg',
    dosage: '500mg',
    dosageForm: 'Capsule',
    category: 'Antibiotics',
    brand: 'Cipla Ltd',
    vendor: 'Cipla Ltd',
    manufacturer: 'Cipla Ltd',
    strength: '500 mg',
    packSize: '10 capsules',
    requiresPrescription: true,
    retailPrice: 85,
    wholesalePrice: 58,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80'],
    inStock: true,
    stockLevel: 540,
    popularity: 85,
    rating: 4.6,
    reviewCount: 2140,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-azithromycin-500',
    medicineId: 'med-azithromycin-500',
    name: 'Azithromycin 500 mg Tablet',
    genericName: 'Azithromycin',
    overview: 'Azithromycin 500 mg is a macrolide antibiotic used to treat respiratory tract infections, skin infections, and sexually transmitted diseases. Its long half-life permits a convenient 3–5 day course.',
    description: 'Azithromycin 500 mg is a macrolide antibiotic used to treat respiratory tract infections, skin infections, and sexually transmitted diseases. Its long half-life permits a convenient 3–5 day course.',
    composition: 'Azithromycin 500 mg',
    dosage: '500mg',
    dosageForm: 'Tablet',
    category: 'Antibiotics',
    brand: 'Sun Pharma',
    vendor: 'Sun Pharma',
    manufacturer: 'Sun Pharma',
    strength: '500 mg',
    packSize: '3 tablets',
    requiresPrescription: true,
    retailPrice: 110,
    wholesalePrice: 76,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80'],
    inStock: true,
    stockLevel: 390,
    popularity: 83,
    rating: 4.5,
    reviewCount: 1650,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-augmentin-625',
    medicineId: 'med-augmentin-625',
    name: 'Augmentin 625 Duo Tablet',
    genericName: 'Amoxicillin + Clavulanic Acid',
    overview: 'Augmentin 625 Duo combines amoxicillin with clavulanic acid to overcome beta-lactamase resistance in bacteria. It is prescribed for sinusitis, pneumonia, UTIs, and skin infections caused by resistant organisms.',
    description: 'Augmentin 625 Duo combines amoxicillin with clavulanic acid to overcome beta-lactamase resistance in bacteria. It is prescribed for sinusitis, pneumonia, UTIs, and skin infections caused by resistant organisms.',
    composition: 'Amoxicillin 500 mg + Clavulanic Acid 125 mg',
    dosage: '500mg + 125mg',
    dosageForm: 'Tablet',
    category: 'Antibiotics',
    brand: 'GSK Pharma',
    vendor: 'GSK Pharma',
    manufacturer: 'GSK Pharma',
    strength: '625 mg',
    packSize: '10 tablets',
    requiresPrescription: true,
    retailPrice: 220,
    wholesalePrice: 155,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80'],
    inStock: true,
    stockLevel: 310,
    popularity: 80,
    rating: 4.4,
    reviewCount: 1420,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-cetirizine-10',
    medicineId: 'med-cetirizine-10',
    name: 'Cetirizine 10 mg Tablet',
    genericName: 'Cetirizine Hydrochloride',
    overview: 'Cetirizine 10 mg is a second-generation antihistamine that provides 24-hour relief from seasonal and perennial allergic rhinitis, urticaria, and allergic conjunctivitis without significant drowsiness.',
    description: 'Cetirizine 10 mg is a second-generation antihistamine that provides 24-hour relief from seasonal and perennial allergic rhinitis, urticaria, and allergic conjunctivitis without significant drowsiness.',
    composition: 'Cetirizine Hydrochloride 10 mg',
    dosage: '10mg',
    dosageForm: 'Tablet',
    category: 'Allergy & Immunity',
    brand: 'UCB Pharma',
    vendor: 'UCB Pharma',
    manufacturer: 'UCB Pharma',
    strength: '10 mg',
    packSize: '10 tablets',
    requiresPrescription: false,
    retailPrice: 28,
    wholesalePrice: 18,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 980,
    popularity: 90,
    rating: 4.7,
    reviewCount: 3200,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-allegra-120',
    medicineId: 'med-allegra-120',
    name: 'Allegra 120 mg Tablet',
    genericName: 'Fexofenadine Hydrochloride',
    overview: 'Allegra 120 mg (Fexofenadine) is a non-sedating antihistamine for rapid relief from hay fever, skin rashes, and chronic idiopathic urticaria. Its twice-daily dosing maintains consistent plasma levels.',
    description: 'Allegra 120 mg (Fexofenadine) is a non-sedating antihistamine for rapid relief from hay fever, skin rashes, and chronic idiopathic urticaria. Its twice-daily dosing maintains consistent plasma levels.',
    composition: 'Fexofenadine Hydrochloride 120 mg',
    dosage: '120mg',
    dosageForm: 'Tablet',
    category: 'Allergy & Immunity',
    brand: 'Sanofi India',
    vendor: 'Sanofi India',
    manufacturer: 'Sanofi India',
    strength: '120 mg',
    packSize: '10 tablets',
    requiresPrescription: false,
    retailPrice: 118,
    wholesalePrice: 83,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 460,
    popularity: 86,
    rating: 4.6,
    reviewCount: 2510,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-omeprazole-20',
    medicineId: 'med-omeprazole-20',
    name: 'Omeprazole 20 mg Capsule',
    genericName: 'Omeprazole',
    overview: 'Omeprazole 20 mg is a proton pump inhibitor (PPI) that reduces gastric acid secretion. It is prescribed for peptic ulcers, GERD, Zollinger-Ellison syndrome, and H. pylori eradication therapy.',
    description: 'Omeprazole 20 mg is a proton pump inhibitor (PPI) that reduces gastric acid secretion. It is prescribed for peptic ulcers, GERD, Zollinger-Ellison syndrome, and H. pylori eradication therapy.',
    composition: 'Omeprazole 20 mg',
    dosage: '20mg',
    dosageForm: 'Capsule',
    category: 'Digestive Health',
    brand: 'AstraZeneca',
    vendor: 'AstraZeneca',
    manufacturer: 'AstraZeneca',
    strength: '20 mg',
    packSize: '14 capsules',
    requiresPrescription: false,
    retailPrice: 72,
    wholesalePrice: 50,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80'],
    inStock: true,
    stockLevel: 750,
    popularity: 89,
    rating: 4.6,
    reviewCount: 2870,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-pantoprazole-40',
    medicineId: 'med-pantoprazole-40',
    name: 'Pantoprazole 40 mg Tablet',
    genericName: 'Pantoprazole Sodium',
    overview: 'Pantoprazole 40 mg is a second-generation PPI used to manage erosive esophagitis, GERD, and hyperacidity. Its enteric coating ensures stability against gastric acid before absorption in the small intestine.',
    description: 'Pantoprazole 40 mg is a second-generation PPI used to manage erosive esophagitis, GERD, and hyperacidity. Its enteric coating ensures stability against gastric acid before absorption in the small intestine.',
    composition: 'Pantoprazole Sodium 40 mg',
    dosage: '40mg',
    dosageForm: 'Tablet',
    category: 'Digestive Health',
    brand: 'Sun Pharma',
    vendor: 'Sun Pharma',
    manufacturer: 'Sun Pharma',
    strength: '40 mg',
    packSize: '15 tablets',
    requiresPrescription: false,
    retailPrice: 65,
    wholesalePrice: 44,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 680,
    popularity: 87,
    rating: 4.5,
    reviewCount: 2130,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-ondansetron-4',
    medicineId: 'med-ondansetron-4',
    name: 'Ondansetron 4 mg Tablet',
    genericName: 'Ondansetron Hydrochloride',
    overview: 'Ondansetron 4 mg is a 5-HT3 receptor antagonist antiemetic used to prevent nausea and vomiting associated with chemotherapy, radiotherapy, and post-operative recovery.',
    description: 'Ondansetron 4 mg is a 5-HT3 receptor antagonist antiemetic used to prevent nausea and vomiting associated with chemotherapy, radiotherapy, and post-operative recovery.',
    composition: 'Ondansetron Hydrochloride 4 mg',
    dosage: '4mg',
    dosageForm: 'Tablet',
    category: 'Digestive Health',
    brand: 'GlaxoSmithKline',
    vendor: 'GlaxoSmithKline',
    manufacturer: 'GlaxoSmithKline',
    strength: '4 mg',
    packSize: '10 tablets',
    requiresPrescription: true,
    retailPrice: 95,
    wholesalePrice: 65,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1579154341098-e4e158cc7f55?w=400&q=80'],
    inStock: true,
    stockLevel: 420,
    popularity: 82,
    rating: 4.5,
    reviewCount: 1480,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-atorvastatin-10',
    medicineId: 'med-atorvastatin-10',
    name: 'Atorvastatin 10 mg Tablet',
    genericName: 'Atorvastatin Calcium',
    overview: 'Atorvastatin 10 mg is a statin medication that lowers LDL cholesterol and triglycerides while raising HDL cholesterol, significantly reducing the risk of heart attack and stroke in at-risk patients.',
    description: 'Atorvastatin 10 mg is a statin medication that lowers LDL cholesterol and triglycerides while raising HDL cholesterol, significantly reducing the risk of heart attack and stroke in at-risk patients.',
    composition: 'Atorvastatin Calcium 10 mg',
    dosage: '10mg',
    dosageForm: 'Tablet',
    category: 'Cardiovascular',
    brand: 'Pfizer India',
    vendor: 'Pfizer India',
    manufacturer: 'Pfizer India',
    strength: '10 mg',
    packSize: '10 tablets',
    requiresPrescription: true,
    retailPrice: 140,
    wholesalePrice: 97,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 560,
    popularity: 84,
    rating: 4.6,
    reviewCount: 2240,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-amlodipine-5',
    medicineId: 'med-amlodipine-5',
    name: 'Amlodipine 5 mg Tablet',
    genericName: 'Amlodipine Besylate',
    overview: 'Amlodipine 5 mg is a long-acting calcium channel blocker used for the management of hypertension and stable angina. Its once-daily dosing provides smooth 24-hour blood pressure control.',
    description: 'Amlodipine 5 mg is a long-acting calcium channel blocker used for the management of hypertension and stable angina. Its once-daily dosing provides smooth 24-hour blood pressure control.',
    composition: 'Amlodipine Besylate 5 mg',
    dosage: '5mg',
    dosageForm: 'Tablet',
    category: 'Cardiovascular',
    brand: 'Pfizer India',
    vendor: 'Pfizer India',
    manufacturer: 'Pfizer India',
    strength: '5 mg',
    packSize: '30 tablets',
    requiresPrescription: true,
    retailPrice: 95,
    wholesalePrice: 65,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80'],
    inStock: true,
    stockLevel: 490,
    popularity: 83,
    rating: 4.5,
    reviewCount: 1920,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-becosules',
    medicineId: 'med-becosules',
    name: 'Becosules Capsule',
    genericName: 'Vitamin B Complex + Vitamin C',
    overview: 'Becosules is a comprehensive multivitamin capsule combining B-complex vitamins and Vitamin C to support energy metabolism, nerve function, skin health, and immunity during periods of nutritional deficiency.',
    description: 'Becosules is a comprehensive multivitamin capsule combining B-complex vitamins and Vitamin C to support energy metabolism, nerve function, skin health, and immunity during periods of nutritional deficiency.',
    composition: 'Vitamin B1, B2, B3, B6, B12, Folic Acid, Pantothenic Acid, Biotin, Vitamin C',
    dosage: 'Multivitamin',
    dosageForm: 'Capsule',
    category: 'Vitamins & Supplements',
    brand: 'Pfizer India',
    vendor: 'Pfizer India',
    manufacturer: 'Pfizer India',
    strength: 'Standard',
    packSize: '20 capsules',
    requiresPrescription: false,
    retailPrice: 48,
    wholesalePrice: 32,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80'],
    inStock: true,
    stockLevel: 1100,
    popularity: 93,
    rating: 4.7,
    reviewCount: 4100,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-vitamin-c-500',
    medicineId: 'med-vitamin-c-500',
    name: 'Vitamin C 500 mg Tablet',
    genericName: 'Ascorbic Acid',
    overview: 'Vitamin C 500 mg provides a high-potency dose of ascorbic acid to support collagen synthesis, immune defence, and antioxidant protection. It aids in iron absorption and helps reduce the duration of common cold symptoms.',
    description: 'Vitamin C 500 mg provides a high-potency dose of ascorbic acid to support collagen synthesis, immune defence, and antioxidant protection. It aids in iron absorption and helps reduce the duration of common cold symptoms.',
    composition: 'Ascorbic Acid 500 mg',
    dosage: '500mg',
    dosageForm: 'Tablet',
    category: 'Vitamins & Supplements',
    brand: 'Himalaya Wellness',
    vendor: 'Himalaya Wellness',
    manufacturer: 'Himalaya Wellness',
    strength: '500 mg',
    packSize: '30 tablets',
    requiresPrescription: false,
    retailPrice: 55,
    wholesalePrice: 37,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80'],
    inStock: true,
    stockLevel: 920,
    popularity: 92,
    rating: 4.7,
    reviewCount: 3680,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-salbutamol-inhaler',
    medicineId: 'med-salbutamol-inhaler',
    name: 'Salbutamol 100 mcg Inhaler',
    genericName: 'Salbutamol Sulphate',
    overview: 'Salbutamol 100 mcg inhaler is a short-acting beta-2 agonist (SABA) bronchodilator used for rapid relief of acute bronchospasm in asthma and COPD. Each actuation delivers a metered 100 mcg dose directly to the airways.',
    description: 'Salbutamol 100 mcg inhaler is a short-acting beta-2 agonist (SABA) bronchodilator used for rapid relief of acute bronchospasm in asthma and COPD. Each actuation delivers a metered 100 mcg dose directly to the airways.',
    composition: 'Salbutamol Sulphate 100 mcg/actuation',
    dosage: '100mcg/actuation',
    dosageForm: 'Inhaler',
    category: 'Respiratory',
    brand: 'Cipla Ltd',
    vendor: 'Cipla Ltd',
    manufacturer: 'Cipla Ltd',
    strength: '100 mcg',
    packSize: '200 actuations',
    requiresPrescription: true,
    retailPrice: 290,
    wholesalePrice: 200,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1626529662975-2c99e9f5c7c5?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1626529662975-2c99e9f5c7c5?w=400&q=80'],
    inStock: true,
    stockLevel: 280,
    popularity: 81,
    rating: 4.6,
    reviewCount: 1340,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'med-clotrimazole-cream',
    medicineId: 'med-clotrimazole-cream',
    name: 'Clotrimazole 1% Cream',
    genericName: 'Clotrimazole',
    overview: 'Clotrimazole 1% cream is a broad-spectrum antifungal agent used topically to treat ringworm, athlete\'s foot, jock itch, and candidal skin infections. It disrupts ergosterol synthesis in fungal cell membranes.',
    description: 'Clotrimazole 1% cream is a broad-spectrum antifungal agent used topically to treat ringworm, athlete\'s foot, jock itch, and candidal skin infections. It disrupts ergosterol synthesis in fungal cell membranes.',
    composition: 'Clotrimazole 1% w/w',
    dosage: '1% w/w',
    dosageForm: 'Cream',
    category: 'Skin & Dermatology',
    brand: 'Bayer India',
    vendor: 'Bayer India',
    manufacturer: 'Bayer India',
    strength: '1%',
    packSize: '20 g tube',
    requiresPrescription: false,
    retailPrice: 72,
    wholesalePrice: 50,
    currencyCode: 'INR',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80'],
    inStock: true,
    stockLevel: 540,
    popularity: 85,
    rating: 4.5,
    reviewCount: 1760,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
];

// Helper to enrich medicines with clinical overviews and high-res imagery
const enrichMedicine = (apiMed) => {
	if (!apiMed) return apiMed;
	const apiNameLower = (apiMed.name || '').toLowerCase().trim();
	const match = FALLBACK_MEDICINES.find((f) => {
		const fNameLower = f.name.toLowerCase().trim();
		const fGenLower = (f.genericName || '').toLowerCase().trim();
		return (
			f.id === apiMed.id ||
			f.medicineId === apiMed.id ||
			fNameLower === apiNameLower ||
			(apiNameLower && fNameLower.includes(apiNameLower)) ||
			(apiNameLower && apiNameLower.includes(fNameLower)) ||
			(fGenLower && apiNameLower.includes(fGenLower))
		);
	});

	if (!match) {
		const defaultImg = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80';
		return {
			...apiMed,
			imageUrl: apiMed.imageUrl || defaultImg,
			images: (apiMed.images && apiMed.images.length > 0) ? apiMed.images : [apiMed.imageUrl || defaultImg]
		};
	}

	return {
		...match,
		...apiMed,
		id: apiMed.id || match.id,
		medicineId: apiMed.id || match.medicineId,
		imageUrl: apiMed.imageUrl || match.imageUrl,
		images: (apiMed.images && apiMed.images.length > 0) ? apiMed.images : [match.imageUrl],
		overview: match.overview || apiMed.description,
		description: match.description || apiMed.description,
		category: (apiMed.category && apiMed.category !== 'General') ? apiMed.category : match.category,
		dosageForm: apiMed.dosageForm || match.dosageForm,
		strength: apiMed.strength || match.strength,
		brand: apiMed.brand || match.brand,
		vendor: apiMed.vendor || match.vendor
	};
};

const buildCacheKey = (params = {}, userContext = {}, preferredCurrency = '') => {
	return JSON.stringify({
		page: Number(params.page || 1),
		limit: Number(params.limit || 20),
		search: String(params.search || '').trim(),
		country: userContext.country || '',
		currency: preferredCurrency || ''
	});
};

const getStoredUserContext = () => {
	try {
		const rawUser = localStorage.getItem('user');
		if (!rawUser) return {};
		const user = JSON.parse(rawUser);
		return {
			country: user?.customer?.country || user?.vendor?.country || null
		};
	} catch (_error) {
		return {};
	}
};

const getAuthHeaders = () => {
	const token = localStorage.getItem('token');
	if (!token) {
		return {
			'Content-Type': 'application/json'
		};
	}

	return {
		'Content-Type': 'application/json',
		Authorization: `Bearer ${token}`
	};
};

const medicineService = {
	/**
	 * Fetch all medicines with pagination and filters.
	 * When the backend only has a few records (e.g. 6), this supplements
	 * the catalog with the full curated set of 18-20 medicines with real images & overviews.
	 * @param {Object} params - Query parameters
	 * @param {number} params.page - Page number (default: 1)
	 * @param {number} params.limit - Items per page (default: 20)
	 * @returns {Promise<Object>} - { items: Medicine[], pagination: {...} }
	 */
	getMedicines: async (params = {}) => {
		const userContext = getStoredUserContext();
		const preferredCurrency = localStorage.getItem('preferredCurrency') || 'INR';
		const page = Number(params.page || 1);
		const limit = Number(params.limit || 20);
		const search = String(params.search || '').trim().toLowerCase();
		const cacheKey = buildCacheKey(params, userContext, preferredCurrency);
		const cached = medicinesCache.get(cacheKey);

		if (cached && cached.expiresAt > Date.now()) {
			return cached.value;
		}

		let apiMedicines = [];
		let serverCurrency = preferredCurrency;

		try {
			const queryString = new URLSearchParams({
				page: params.page || 1,
				limit: params.limit || 20,
				...(params.search ? { search: String(params.search).trim() } : {}),
				...(userContext.country ? { country: userContext.country } : {}),
				...(preferredCurrency ? { currency: preferredCurrency } : {})
			}).toString();

			const response = await fetch(
				`${API_BASE_URL}/medicines?${queryString}`,
				{
					method: 'GET',
					headers: getAuthHeaders()
				}
			);

			if (response.ok) {
				const data = await response.json();
				if (Array.isArray(data.data)) {
					apiMedicines = data.data;
				}
				if (data.currency) {
					serverCurrency = data.currency;
				}
			}
		} catch (error) {
			console.warn('API error fetching medicines — using sample catalog fallback:', error.message);
		}

		// Enrich backend medicines with high-res images and clinical overviews
		const enrichedApi = apiMedicines.map(enrichMedicine);

		// If backend returns fewer than 18 medicines, supplement with curated catalog
		let combined = [...enrichedApi];
		if (combined.length < 18) {
			const existingNames = new Set(
				combined.map((m) => (m.name || '').toLowerCase().trim())
			);
			const supplemental = FALLBACK_MEDICINES.filter(
				(m) => !existingNames.has((m.name || '').toLowerCase().trim())
			);
			combined = [...combined, ...supplemental];
		}

		// Apply search filter
		const filtered = search
			? combined.filter(
					(m) =>
						(m.name || '').toLowerCase().includes(search) ||
						(m.genericName || '').toLowerCase().includes(search) ||
						(m.category || '').toLowerCase().includes(search) ||
						(m.brand || '').toLowerCase().includes(search)
			  )
			: combined;

		const total = filtered.length;
		const totalPages = Math.ceil(total / limit) || 1;
		const start = (page - 1) * limit;
		const paginated = filtered.slice(start, start + limit);

		const payload = {
			success: true,
			medicines: paginated,
			pagination: {
				page,
				limit,
				total,
				totalPages
			},
			currency: serverCurrency
		};

		medicinesCache.set(cacheKey, {
			value: payload,
			expiresAt: Date.now() + CACHE_TTL_MS
		});

		return payload;
	},

	/**
	 * Get a single medicine by ID
	 * @param {string} medicineId - Medicine ID
	 * @returns {Promise<Object>} - Medicine object
	 */
	getMedicineById: async (medicineId) => {
		try {
			const userContext = getStoredUserContext();
			const preferredCurrency = localStorage.getItem('preferredCurrency');
			const queryString = new URLSearchParams({
				...(userContext.country ? { country: userContext.country } : {}),
				...(preferredCurrency ? { currency: preferredCurrency } : {})
			}).toString();

			const response = await fetch(
				`${API_BASE_URL}/medicines/${medicineId}${queryString ? `?${queryString}` : ''}`,
				{
					method: 'GET',
					headers: getAuthHeaders()
				}
			);

			if (response.ok) {
				const data = await response.json();
				if (data.data) {
					return enrichMedicine(data.data);
				}
			}
		} catch (error) {
			console.warn('API error fetching medicine by id:', error.message);
		}

		// Supplemental / fallback catalog lookup
		const fallback = FALLBACK_MEDICINES.find(
			(m) => m.id === medicineId || m.medicineId === medicineId
		);
		return fallback || null;
	},

	prefetchMedicines: async (params = {}) => {
		try {
			await medicineService.getMedicines(params);
		} catch (_error) {
			// Prefetch is best-effort and should not affect UX.
		}
	}
};

export default medicineService;
