import { ExecutionContext } from '@nitrostack/core';
import { MedicineService } from '../../database/medicine.service.js';
export declare class StockTools {
    private readonly medicines;
    constructor(medicines: MedicineService);
    searchMedicines(input: {
        query: string;
    }, ctx: ExecutionContext): Promise<{
        query: string;
        count: number;
        medicines: import("../../database/medicine.service.js").MedicineView[];
    }>;
    getMedicine(input: {
        medicineId: string;
    }, ctx: ExecutionContext): Promise<{
        found: boolean;
        message: string;
        medicine?: undefined;
    } | {
        found: boolean;
        medicine: import("../../database/medicine.service.js").MedicineView;
        message?: undefined;
    }>;
    listLowStock(_input: unknown, ctx: ExecutionContext): Promise<{
        count: number;
        medicines: import("../../database/medicine.service.js").MedicineView[];
    }>;
}
//# sourceMappingURL=stock.tools.d.ts.map