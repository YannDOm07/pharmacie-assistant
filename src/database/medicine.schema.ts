import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Medicine document shape stored in the `medicines` collection.
 */
export interface MedicineDoc extends Document {
  medicineId: string;
  name: string;
  activeIngredient: string;
  therapeuticClass: string;
  form: string;
  strength: string;
  stock: number;
  reorderThreshold: number;
  price: number;
  imageUrl: string;
  description: string;
  indications: string[];
  updatedAt: Date;
}

const MedicineSchema = new Schema<MedicineDoc>({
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
export const MedicineModel: Model<MedicineDoc> =
  (mongoose.models.Medicine as Model<MedicineDoc>) ||
  mongoose.model<MedicineDoc>('Medicine', MedicineSchema, 'medicines');
