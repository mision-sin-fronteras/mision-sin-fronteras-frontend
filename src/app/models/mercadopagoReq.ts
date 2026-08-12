export interface CrearPreferenciaRequestMP {
    uuid: string;
    nombreCompleto: string;
    email: string;
    dni: number;
    origin: string;
    title: string;
    description?: string;
    unitPrice: number;
    payerEmail?: string;
}