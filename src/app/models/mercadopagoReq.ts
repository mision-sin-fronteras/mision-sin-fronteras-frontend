export interface CrearPreferenciaRequestMP {
    uuid: string;
    origin: string;
    title: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    currencyId: string; 
    payerEmail?: string;
}