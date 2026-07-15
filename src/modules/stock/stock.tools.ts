import { ToolDecorator as Tool, Widget, Injectable, ExecutionContext, z } from '@nitrostack/core';
import { MedicineService } from '../../database/medicine.service.js';

@Injectable({ deps: [MedicineService] })
export class StockTools {
  constructor(private readonly medicines: MedicineService) {}

  @Tool({
    name: 'search-medicines',
    description:
      'AUTHORITATIVE source for medicine availability and stock levels. You MUST call this tool for ANY question about whether a medicine is in stock, how many units are available, or to find a medicine by name, active ingredient, therapeutic class (e.g. "antibiotic") or indication (e.g. "fever"). NEVER answer stock/availability questions from prior knowledge — always call this tool. Returns matching medicine cards with current stock levels and images. Renders the medicine-list widget.',
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          'Search term: a medicine name (amoxicillin), therapeutic class (antibiotic), or symptom/indication (fever, pain).'
        )
    })
  })
  @Widget('medicine-list')
  async searchMedicines(input: { query: string }, ctx: ExecutionContext) {
    ctx.logger.info('search-medicines', { query: input.query });
    const results = await this.medicines.search(input.query);
    return {
      query: input.query,
      count: results.length,
      medicines: results
    };
  }

  @Tool({
    name: 'get-medicine',
    description:
      'Fetch ONE medicine by its EXACT id (must start with "med_", e.g. med_aspirin) — typically after the user taps a card from the medicine-list widget. Do NOT use this to search by medicine name or to answer availability/stock questions — use search-medicines for that.',
    inputSchema: z.object({
      medicineId: z
        .string()
        .describe('Exact medicine id starting with med_ (e.g. med_aspirin). NOT a plain name.')
    })
  })
  @Widget('medicine-list')
  async getMedicine(input: { medicineId: string }, ctx: ExecutionContext) {
    ctx.logger.info('get-medicine', { medicineId: input.medicineId });
    const medicine =
      (await this.medicines.getById(input.medicineId)) ??
      (await this.medicines.resolve(input.medicineId));
    if (!medicine) {
      return {
        found: false,
        count: 0,
        medicines: [],
        message: `No medicine found matching "${input.medicineId}".`
      };
    }
    return {
      found: true,
      query: medicine.name,
      count: 1,
      medicine,
      medicines: [medicine]
    };
  }

  @Tool({
    name: 'list-low-stock',
    description:
      'List every medicine that is below its reorder threshold or out of stock — i.e. what needs to be reordered. Renders the medicine-list widget.',
    inputSchema: z.object({})
  })
  @Widget('medicine-list')
  async listLowStock(_input: unknown, ctx: ExecutionContext) {
    ctx.logger.info('list-low-stock');
    const items = await this.medicines.listLowStock();
    return {
      count: items.length,
      medicines: items
    };
  }
}
