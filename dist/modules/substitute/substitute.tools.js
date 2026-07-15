var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ToolDecorator as Tool, Injectable, z } from '@nitrostack/core';
import { MedicineService } from '../../database/medicine.service.js';
let SubstituteTools = class SubstituteTools {
    medicines;
    constructor(medicines) {
        this.medicines = medicines;
    }
    async findSubstitutes(input, ctx) {
        ctx.logger.info('find-substitutes', { medicineId: input.medicineId });
        // Resolve id-or-name to a canonical medicine first.
        const resolved = (await this.medicines.getById(input.medicineId)) ??
            (await this.medicines.resolve(input.medicineId));
        if (!resolved) {
            return {
                found: false,
                source: null,
                substitutes: [],
                count: 0,
                message: `No medicine found matching "${input.medicineId}".`
            };
        }
        const { source, substitutes } = await this.medicines.findSubstitutes(resolved.medicineId);
        if (!substitutes.length) {
            return {
                found: true,
                source,
                substitutes: [],
                count: 0,
                message: `No in-stock substitute available for ${source?.name} (active ingredient: ${source?.activeIngredient}). It has a unique active ingredient in the current inventory.`
            };
        }
        return {
            found: true,
            source,
            substitutes,
            count: substitutes.length,
            message: `Found ${substitutes.length} in-stock substitute(s) for ${source?.name} sharing active ingredient ${source?.activeIngredient}.`
        };
    }
    async reserveStock(input, ctx) {
        ctx.logger.info('reserve-stock', {
            medicineId: input.medicineId,
            quantity: input.quantity
        });
        const resolved = (await this.medicines.getById(input.medicineId)) ??
            (await this.medicines.resolve(input.medicineId));
        if (!resolved) {
            return {
                success: false,
                reason: 'not_found',
                message: `No medicine found matching "${input.medicineId}".`
            };
        }
        const result = await this.medicines.reserve(resolved.medicineId, input.quantity);
        if (!result.ok) {
            const available = result.medicine?.stock ?? 0;
            return {
                success: false,
                reason: result.reason,
                medicine: result.medicine,
                message: available <= 0
                    ? `Cannot reserve ${input.quantity} units of ${resolved.name} — it is out of stock (0 units available).`
                    : `Cannot reserve ${input.quantity} units of ${resolved.name} — only ${available} unit(s) available.`
            };
        }
        const m = result.medicine;
        const lowStock = m.lowStock;
        const base = `Reserved ${input.quantity} unit(s) of ${m.name}. New stock level: ${m.stock}.`;
        return {
            success: true,
            medicine: m,
            newStockLevel: m.stock,
            lowStockWarning: lowStock,
            message: lowStock
                ? `${base} ⚠️ Low-stock warning: this is below the reorder threshold of ${m.reorderThreshold} — consider reordering.`
                : base
        };
    }
};
__decorate([
    Tool({
        name: 'find-substitutes',
        description: 'Find in-stock alternative medicines that share the same active ingredient as the given medicine, ranked by available stock. Accepts a medicine id (med_ibuprofen) or a name (ibuprofen). Returns an empty list with a clear message when no in-stock substitute exists.',
        inputSchema: z.object({
            medicineId: z
                .string()
                .describe('Medicine id (med_ibuprofen) or name to find substitutes for.')
        })
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SubstituteTools.prototype, "findSubstitutes", null);
__decorate([
    Tool({
        name: 'reserve-stock',
        description: 'Reserve (decrement) a quantity of a medicine from inventory. Accepts a medicine id (med_amoxicillin) or a name (amoxicillin). Fails if the medicine is out of stock or lacks enough units. On success returns the new stock level plus a low-stock warning when the remaining level falls below the reorder threshold.',
        inputSchema: z.object({
            medicineId: z
                .string()
                .describe('Medicine id (med_amoxicillin) or name to reserve.'),
            quantity: z
                .number()
                .int()
                .positive()
                .describe('Number of units to reserve.')
        })
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SubstituteTools.prototype, "reserveStock", null);
SubstituteTools = __decorate([
    Injectable({ deps: [MedicineService] }),
    __metadata("design:paramtypes", [MedicineService])
], SubstituteTools);
export { SubstituteTools };
//# sourceMappingURL=substitute.tools.js.map