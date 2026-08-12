export interface CrearPreferenciaRequestMP {
    uuid: string;
    nombreCompleto: string;
    email: string;
    dni: number;
    origin: string;
    title: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    currencyId: string; 
    payerEmail?: string;
}