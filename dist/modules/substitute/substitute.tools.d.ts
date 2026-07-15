import { ExecutionContext } from '@nitrostack/core';
import { MedicineService } from '../../database/medicine.service.js';
export declare class SubstituteTools {
    private readonly medicines;
    constructor(medicines: MedicineService);
    findSubstitutes(input: {
        medicineId: string;
    }, ctx: ExecutionContext): Promise<{
        found: boolean;
        source: import("../../database/medicine.service.js").MedicineView | null;
        substitutes: import("../../database/medicine.service.js").MedicineView[];
        count: number;
        message: string;
    }>;
    reserveStock(input: {
        medicineId: string;
        quantity: number;
    }, ctx: ExecutionContext): Promise<{
        success: boolean;
        reason: string;
        message: string;
        medicine?: undefined;
        newStockLevel?: undefined;
        lowStockWarning?: undefined;
    } | {
        success: boolean;
        reason: "not_found" | "insufficient";
        medicine: import("../../database/medicine.service.js").MedicineView | null;
        message: string;
        newStockLevel?: undefined;
        lowStockWarning?: undefined;
    } | {
        success: boolean;
        medicine: import("../../database/medicine.service.js").MedicineView;
        newStockLevel: number;
        lowStockWarning: boolean;
        message: string;
        reason?: undefined;
    }>;
}
//# sourceMappingURL=substitute.tools.d.ts.map