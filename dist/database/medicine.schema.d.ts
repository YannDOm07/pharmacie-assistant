import { Document, Model } from 'mongoose';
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
/**
 * Reuse the compiled model across hot reloads to avoid
 * "OverwriteModelError" during dev.
 */
export declare const MedicineModel: Model<MedicineDoc>;
//# sourceMappingURL=medicine.schema.d.ts.map