var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ToolDecorator as Tool, Widget, Injectable, z } from '@nitrostack/core';
import { MedicineService } from '../../database/medicine.service.js';
let StockTools = class StockTools {
    medicines;
    constructor(medicines) {
        this.medicines = medicines;
    }
    async searchMedicines(input, ctx) {
        ctx.logger.info('search-medicines', { query: input.query });
        const results = await this.medicines.search(input.query);
        return {
            query: input.query,
            count: results.length,
            medicines: results
        };
    }
    async getMedicine(input, ctx) {
        ctx.logger.info('get-medicine', { medicineId: input.medicineId });
        const medicine = (await this.medicines.getById(input.medicineId)) ??
            (await this.medicines.resolve(input.medicineId));
        if (!medicine) {
            return {
                found: false,
                message: `No medicine found matching "${input.medicineId}".`
            };
        }
        return { found: true, medicine };
    }
    async listLowStock(_input, ctx) {
        ctx.logger.info('list-low-stock');
        const items = await this.medicines.listLowStock();
        return {
            count: items.length,
            medicines: items
        };
    }
};
__decorate([
    Tool({
        name: 'search-medicines',
        description: 'AUTHORITATIVE source for medicine availability and stock levels. You MUST call this tool for ANY question about whether a medicine is in stock, how many units are available, or to find a medicine by name, active ingredient, therapeutic class (e.g. "antibiotic") or indication (e.g. "fever"). NEVER answer stock/availability questions from prior knowledge — always call this tool. Returns matching medicine cards with current stock levels and images. Renders the medicine-list widget.',
        inputSchema: z.object({
            query: z
                .string()
                .describe('Search term: a medicine name (amoxicillin), therapeutic class (antibiotic), or symptom/indication (fever, pain).')
        })
    }),
    Widget('medicine-list'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StockTools.prototype, "searchMedicines", null);
__decorate([
    Tool({
        name: 'get-medicine',
        description: 'Fetch ONE medicine by its EXACT id (must start with "med_", e.g. med_aspirin) — typically after the user taps a card from the medicine-list widget. Do NOT use this to search by medicine name or to answer availability/stock questions — use search-medicines for that.',
        inputSchema: z.object({
            medicineId: z
                .string()
                .describe('Exact medicine id starting with med_ (e.g. med_aspirin). NOT a plain name.')
        })
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StockTools.prototype, "getMedicine", null);
__decorate([
    Tool({
        name: 'list-low-stock',
        description: 'List every medicine that is below its reorder threshold or out of stock — i.e. what needs to be reordered.',
        inputSchema: z.object({})
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StockTools.prototype, "listLowStock", null);
StockTools = __decorate([
    Injectable({ deps: [MedicineService] }),
    __metadata("design:paramtypes", [MedicineService])
], StockTools);
export { StockTools };
//# sourceMappingURL=stock.tools.js.map