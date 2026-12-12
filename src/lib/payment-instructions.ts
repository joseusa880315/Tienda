export type PaymentInstruction = {
  title: string;
  steps: string[];
  note?: string;
};

const INSTRUCTIONS: Record<string, PaymentInstruction> = {
  card: {
    title: "Pago con tarjeta",
    steps: [
      "Revisa el monto total de tu pedido.",
      "Introduce los datos de tu tarjeta (número, fecha de vencimiento y CVV).",
      "Confirma que la dirección de facturación sea correcta.",
      "Autoriza el pago (puede solicitar código 3D Secure/SMS de tu banco).",
      "Guarda el comprobante de pago y el número de pedido.",
    ],
    note: "No compartas tu CVV por mensajes o correo.",
  },
  bizum: {
    title: "Pago con Bizum",
    steps: [
      "Abre la app de tu banco y entra en Bizum.",
      "Elige la opción de pagar a comercio/empresa (o enviar pago según indique la tienda).",
      "Introduce el identificador Bizum de la tienda y el importe exacto.",
      "En el concepto, escribe tu número de pedido.",
      "Confirma la operación y guarda el comprobante.",
    ],
    note: "Bizum es inmediato; usa el número de pedido como referencia.",
  },
  paypal: {
    title: "Pago con PayPal",
    steps: [
      "Inicia sesión en tu cuenta de PayPal.",
      "Revisa el destinatario y el importe del pedido.",
      "Selecciona tu fuente de pago (saldo, tarjeta o banco) dentro de PayPal.",
      "Confirma el pago.",
      "Guarda el comprobante/ID de transacción de PayPal.",
    ],
  },
  payer: {
    title: "Pago con Payer",
    steps: [
      "Revisa el importe total y el número de pedido.",
      "Accede al enlace o método de cobro indicado por la tienda para Payer.",
      "Introduce los datos solicitados y verifica el importe.",
      "Confirma el pago.",
      "Guarda el comprobante de la operación.",
    ],
  },
  bank_transfer: {
    title: "Pago por transferencia bancaria",
    steps: [
      "Copia los datos bancarios de la tienda y el importe exacto.",
      "Realiza la transferencia desde tu banco (online o en oficina).",
      "Incluye el número de pedido en el concepto/referencia.",
      "Guarda el comprobante de la transferencia.",
      "El pedido se procesará cuando se confirme la recepción.",
    ],
    note: "Las transferencias pueden tardar según el banco.",
  },
  zelle: {
    title: "Pago con Zelle",
    steps: [
      "Abre la app de tu banco o Zelle.",
      "Elige enviar dinero con Zelle.",
      "Introduce el correo/teléfono Zelle de la tienda y el importe exacto.",
      "En el mensaje/memo escribe tu número de pedido.",
      "Confirma el envío y guarda el comprobante.",
    ],
    note: "Zelle suele ser inmediato entre bancos compatibles.",
  },
  apple_pay: {
    title: "Pago con Apple Pay",
    steps: [
      "Selecciona Apple Pay como método de pago.",
      "Verifica el importe y la tarjeta asociada.",
      "Autoriza el pago con Face ID, Touch ID o código.",
      "Espera la confirmación del pago.",
      "Guarda el comprobante mostrado en pantalla.",
    ],
  },
  google_pay: {
    title: "Pago con Google Pay",
    steps: [
      "Selecciona Google Pay como método de pago.",
      "Verifica el importe y la tarjeta asociada.",
      "Autoriza el pago en tu dispositivo.",
      "Espera la confirmación del pago.",
      "Guarda el comprobante mostrado en pantalla.",
    ],
  },
  bnpl: {
    title: "Pago a plazos (Buy Now, Pay Later)",
    steps: [
      "Elige el proveedor de pago a plazos disponible (Affirm/Klarna/Afterpay).",
      "Inicia sesión o crea tu cuenta con el proveedor.",
      "Revisa el plan de cuotas, fechas e importe total.",
      "Acepta los términos y confirma la compra.",
      "Guarda la confirmación del plan de pago.",
    ],
    note: "La aprobación depende del proveedor.",
  },
};

export function getPaymentInstructions(methodId: string): PaymentInstruction {
  return (
    INSTRUCTIONS[methodId] ?? {
      title: "Pago",
      steps: [
        "Revisa el importe total de tu pedido.",
        "Sigue las instrucciones del método de pago seleccionado.",
        "Incluye el número de pedido como referencia.",
        "Guarda el comprobante.",
      ],
    }
  );
}
