/**
 * Seed script for the `medicines` collection in the Yannick database.
 *
 * Run with:  node --loader ts-node/esm src/database/seed.ts
 * or (compiled):  node dist/database/seed.js
 *
 * This is a standalone maintenance script (NOT part of the MCP server
 * runtime), so plain console output is acceptable here.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { MedicineModel } from './medicine.schema.js';
const MEDICINES = [
    {
        medicineId: 'med_amoxicillin',
        name: 'Amoxil 500mg',
        activeIngredient: 'Amoxicillin',
        therapeuticClass: 'Antibiotic',
        form: 'Capsule',
        strength: '500mg',
        stock: 120,
        reorderThreshold: 40,
        price: 8.5,
        imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwxfHxhbW94aWNpbGxpbiUyMGFudGliaW90aWMlMjBjYXBzdWxlc3xlbnwxfDB8fHwxNzg0MTE4NjE4fDA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Broad-spectrum penicillin antibiotic for bacterial infections of the ear, throat, chest and urinary tract.',
        indications: ['bacterial infection', 'chest infection', 'ear infection', 'sore throat']
    },
    {
        medicineId: 'med_amoxiclav',
        name: 'Augmentin 625mg',
        activeIngredient: 'Amoxicillin',
        therapeuticClass: 'Antibiotic',
        form: 'Tablet',
        strength: '625mg',
        stock: 65,
        reorderThreshold: 30,
        price: 12.9,
        imageUrl: 'https://images.unsplash.com/photo-1675851143055-23ae996bb212?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwyfHxhbW94aWNpbGxpbiUyMGFudGliaW90aWMlMjBjYXBzdWxlc3xlbnwxfDB8fHwxNzg0MTE4NjE4fDA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Amoxicillin with clavulanic acid — a stronger antibiotic option covering resistant bacterial infections.',
        indications: ['bacterial infection', 'sinusitis', 'chest infection']
    },
    {
        medicineId: 'med_ibuprofen',
        name: 'Nurofen 400mg',
        activeIngredient: 'Ibuprofen',
        therapeuticClass: 'NSAID',
        form: 'Tablet',
        strength: '400mg',
        stock: 22,
        reorderThreshold: 25,
        price: 5.25,
        imageUrl: 'https://images.unsplash.com/photo-1563213126-a4273aed2016?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwxfHxibGlzdGVyJTIwcGFjayUyMHBpbGxzJTIwdGFibGV0c3xlbnwxfDB8fHwxNzg0MTE4NjMxfDA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Non-steroidal anti-inflammatory for pain, fever and inflammation. Currently near the reorder threshold.',
        indications: ['pain', 'fever', 'inflammation', 'headache']
    },
    {
        medicineId: 'med_ibuprofen_gel',
        name: 'Ibuprofen Relief Gel 5%',
        activeIngredient: 'Ibuprofen',
        therapeuticClass: 'NSAID',
        form: 'Topical gel',
        strength: '5%',
        stock: 48,
        reorderThreshold: 20,
        price: 6.4,
        imageUrl: 'https://images.unsplash.com/photo-1614162063681-1adc832305b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwxfHxwYWluJTIwcmVsaWVmJTIwZ2VsJTIwdHViZSUyMHBoYXJtYWN5fGVufDF8MHx8fDE3ODQxMTg2MzB8MA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Topical ibuprofen gel for muscle and joint pain — a substitute route when oral NSAIDs are unsuitable.',
        indications: ['muscle pain', 'joint pain', 'inflammation']
    },
    {
        medicineId: 'med_paracetamol',
        name: 'Panadol 500mg',
        activeIngredient: 'Paracetamol',
        therapeuticClass: 'Analgesic',
        form: 'Tablet',
        strength: '500mg',
        stock: 0,
        reorderThreshold: 30,
        price: 3.75,
        imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwxfHxwYXJhY2V0YW1vbCUyMHRhYmxldHMlMjBtZWRpY2luZXxlbnwxfDB8fHwxNzg0MTE4NjIwfDA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Standard paracetamol for pain and fever. Currently OUT OF STOCK — reach for a substitute.',
        indications: ['pain', 'fever', 'headache']
    },
    {
        medicineId: 'med_paracetamol_syrup',
        name: 'Calpol Syrup 120mg/5ml',
        activeIngredient: 'Paracetamol',
        therapeuticClass: 'Analgesic',
        form: 'Oral syrup',
        strength: '120mg/5ml',
        stock: 54,
        reorderThreshold: 20,
        price: 4.6,
        imageUrl: 'https://images.unsplash.com/photo-1635166304271-04931640a450?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwxfHxjb3VnaCUyMHN5cnVwJTIwYm90dGxlJTIwbWVkaWNpbmV8ZW58MXwwfHx8MTc4NDExODYyOXww&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Paediatric paracetamol syrup — an in-stock substitute for Panadol tablets when the tablet form is unavailable.',
        indications: ['pain', 'fever', 'teething']
    },
    {
        medicineId: 'med_paracetamol_forte',
        name: 'Paracetamol Forte 1g',
        activeIngredient: 'Paracetamol',
        therapeuticClass: 'Analgesic',
        form: 'Tablet',
        strength: '1000mg',
        stock: 38,
        reorderThreshold: 25,
        price: 5.1,
        imageUrl: 'https://images.unsplash.com/photo-1573883430697-4c3479aae6b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwyfHxwYXJhY2V0YW1vbCUyMHRhYmxldHMlMjBtZWRpY2luZXxlbnwxfDB8fHwxNzg0MTE4NjIwfDA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'High-strength 1g paracetamol tablet — an in-stock substitute for standard Panadol 500mg.',
        indications: ['pain', 'fever', 'headache']
    },
    {
        medicineId: 'med_aspirin',
        name: 'Aspirin 300mg',
        activeIngredient: 'Acetylsalicylic acid',
        therapeuticClass: 'NSAID',
        form: 'Tablet',
        strength: '300mg',
        stock: 90,
        reorderThreshold: 30,
        price: 2.95,
        imageUrl: 'https://images.unsplash.com/photo-1573883430697-4c3479aae6b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwyfHxhc3BpcmluJTIwdGFibGV0cyUyMHBoYXJtYWN5fGVufDF8MHx8fDE3ODQxMTY5NTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Acetylsalicylic acid for pain, fever and low-dose cardiovascular protection.',
        indications: ['pain', 'fever', 'blood thinning', 'headache']
    },
    {
        medicineId: 'med_cetirizine',
        name: 'Zyrtec 10mg',
        activeIngredient: 'Cetirizine',
        therapeuticClass: 'Antihistamine',
        form: 'Tablet',
        strength: '10mg',
        stock: 70,
        reorderThreshold: 25,
        price: 6.8,
        imageUrl: 'https://images.unsplash.com/photo-1522335579687-9c718c5184d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwyfHxhbnRpaGlzdGFtaW5lJTIwYWxsZXJneSUyMG1lZGljaW5lJTIwYm94fGVufDF8MHx8fDE3ODQxMTg2MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Once-daily antihistamine for hay fever, allergies and itching.',
        indications: ['allergy', 'hay fever', 'itching', 'hives']
    },
    {
        medicineId: 'med_cough_syrup',
        name: 'Benylin Cough Syrup',
        activeIngredient: 'Dextromethorphan',
        therapeuticClass: 'Antitussive',
        form: 'Oral syrup',
        strength: '15mg/5ml',
        stock: 18,
        reorderThreshold: 20,
        price: 7.2,
        imageUrl: 'https://images.unsplash.com/photo-1728931710064-57f73342f5f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w5OTQ3NTl8MHwxfHNlYXJjaHwyfHxjb3VnaCUyMHN5cnVwJTIwYm90dGxlJTIwbWVkaWNpbmV8ZW58MXwwfHx8MTc4NDExODYyOXww&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'Dry cough suppressant syrup. Currently below the reorder threshold.',
        indications: ['dry cough', 'cough']
    }
];
async function seed() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI is not set in the environment');
    }
    await mongoose.connect(uri);
    console.log('Connected to MongoDB. Seeding medicines…');
    await MedicineModel.deleteMany({});
    const now = new Date();
    await MedicineModel.insertMany(MEDICINES.map((m) => ({ ...m, updatedAt: now })));
    const count = await MedicineModel.countDocuments();
    console.log(`Seeded ${count} medicines into the "medicines" collection.`);
    await mongoose.disconnect();
    console.log('Done.');
}
seed()
    .then(() => process.exit(0))
    .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map