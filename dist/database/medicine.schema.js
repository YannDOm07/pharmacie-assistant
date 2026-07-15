import mongoose, { Schema } from 'mongoose';
const MedicineSchema = new Schema({
    medicineId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, index: true },
    activeIngredient: { type: String, required: true, index: true },
    therapeuticClass: { type: String, required: true, index: true },
    form: { type: String, required: true },
    strength: { type: String, required: true },
    stock: { type: Number, required: true, default: 0 },
    reorderThreshold: { type: Number, required: true, default: 20 },
    price: { type: Number, required: true, default: 0 },
    imageUrl: { type: String, required: true },
    description: { type: String, default: '' },
    indications: { type: [String], default: [] },
    updatedAt: { type: Date, default: () => new Date() }
});
/**
 * Reuse the compiled model across hot reloads to avoid
 * "OverwriteModelError" during dev.
 */
export const MedicineModel = mongoose.models.Medicine ||
    mongoose.model('Medicine', MedicineSchema, 'medicines');
//# sourceMappingURL=medicine.schema.js.map