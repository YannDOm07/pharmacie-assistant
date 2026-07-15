import { DatabaseService } from './database.service.js';
/**
 * Plain-object view of a medicine returned to tools/widgets.
 */
export interface MedicineView {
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
    inStock: boolean;
    lowStock: boolean;
    status: 'in_stock' | 'low_stock' | 'out_of_stock';
}
/**
 * Shared data-access layer for the `medicines` collection.
 * Injected by both the stock and substitute tool classes.
 */
export declare class MedicineService {
    private readonly db;
    constructor(db: DatabaseService);
    /**
     * Full-text-ish search across name, active ingredient,
     * therapeutic class and indications.
     */
    search(query: string): Promise<MedicineView[]>;
    getById(medicineId: string): Promise<MedicineView | null>;
    /**
     * Resolve a medicine by id first, then fall back to a name /
     * ingredient match so conversational references ("amoxicillin",
     * "Panadol") work without an explicit id.
     */
    resolve(reference: string): Promise<MedicineView | null>;
    /**
     * In-stock alternatives that share the same active ingredient,
     * excluding the source medicine, ranked by stock level.
     */
    findSubstitutes(medicineId: string): Promise<{
        source: MedicineView | null;
        substitutes: MedicineView[];
    }>;
    listLowStock(): Promise<MedicineView[]>;
    /**
     * Atomically decrement stock. Returns the updated view, or null
     * if the medicine does not exist, or `insufficient` when there
     * is not enough stock to satisfy the request.
     */
    reserve(medicineId: string, quantity: number): Promise<{
        ok: true;
        medicine: MedicineView;
    } | {
        ok: false;
        reason: 'not_found' | 'insufficient';
        medicine: MedicineView | null;
    }>;
}
//# sourceMappingURL=medicine.service.d.ts.map