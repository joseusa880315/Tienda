import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    id: "jamon-embuchado",
    name: "Jamón Embuchado",
    description: "Jamón embuchado curado lentamente, de sabor intenso y textura suave. Ideal para tablas, bocadillos y aperitivos.",
    price: 24.9,
    category: "Embutidos",
    image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=800&h=800&fit=crop&q=80&auto=format",
    badge: "Más vendido",
    features: JSON.stringify(["Curado tradicional", "Corte fino", "Pack 500 g", "Sabor intenso"]),
  },
  {
    id: "chorizo-ahumado-artesanal",
    name: "Chorizo Ahumado Artesanal",
    description: "Chorizo de carne seleccionada con especias naturales y ahumado lento. Perfecto para asados y recetas caseras.",
    price: 12.5,
    category: "Cárnicos",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&h=800&fit=crop&q=80&auto=format",
    badge: "Nuevo",
    features: JSON.stringify(["Ahumado natural", "Receta artesanal", "Pack 450 g", "Listo para cocinar"]),
  },
  {
    id: "salchichon-premium",
    name: "Salchichón Premium",
    description: "Salchichón de grano selecto con condimento equilibrado. Un clásico para picadas y desayunos.",
    price: 9.99,
    category: "Embutidos",
    image: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&h=800&fit=crop&q=80&auto=format",
    badge: null,
    features: JSON.stringify(["Grano selecto", "Sabor suave", "Pack 400 g", "Fácil de cortar"]),
  },
  {
    id: "lomo-cerdo-curado",
    name: "Lomo de Cerdo Curado",
    description: "Lomo magro curado con especias, bajo en grasa y lleno de sabor. Excelente para snacks y entradas.",
    price: 18.75,
    category: "Cárnicos",
    image: "https://images.unsplash.com/photo-1603048297172-c92544798d5a?w=800&h=800&fit=crop&q=80&auto=format",
    badge: null,
    features: JSON.stringify(["Corte magro", "Curado en seco", "Pack 350 g", "Alto en proteína"]),
  },
  {
    id: "kit-aseo-personal",
    name: "Kit de Aseo Personal",
    description: "Kit completo con esenciales de cuidado diario para una rutina fresca y práctica en casa o de viaje.",
    price: 14.99,
    category: "Aseo personal",
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=800&fit=crop&q=80&auto=format",
    badge: "Oferta",
    features: JSON.stringify(["Uso diario", "Presentación práctica", "5 piezas", "Ideal para regalo"]),
  },
  {
    id: "jabon-gel-cuidado",
    name: "Gel & Jabón de Cuidado",
    description: "Dúo de gel de ducha y jabón suave que limpia e hidrata la piel con una sensación fresca y agradable.",
    price: 8.5,
    category: "Aseo personal",
    image: "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?w=800&h=800&fit=crop&q=80&auto=format",
    badge: null,
    features: JSON.stringify(["Fórmula suave", "Aroma fresco", "Uso familiar", "Pack dúo"]),
  },
  {
    id: "licuadora-potente-600w",
    name: "Licuadora Potente 600W",
    description: "Licuadora de alto rendimiento para jugos, batidos y salsas. Vaso resistente y cuchillas de acero inoxidable.",
    price: 59.9,
    category: "Cocina",
    image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&h=800&fit=crop&q=80&auto=format",
    badge: null,
    features: JSON.stringify(["600 W de potencia", "Vaso 1.5 L", "2 velocidades", "Acero inoxidable"]),
  },
  {
    id: "aspiradora-compacta-hogar",
    name: "Aspiradora Compacta para el Hogar",
    description: "Aspiradora ligera y potente para mantener tu hogar limpio. Fácil de guardar y con accesorios incluidos.",
    price: 89.0,
    category: "Hogar",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&h=800&fit=crop&q=80&auto=format",
    badge: null,
    features: JSON.stringify(["Diseño compacto", "Bajo consumo", "Filtro lavable", "Accesorios incluidos"]),
  },
];

async function main() {
  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: p,
    });
  }
  await prisma.storeSetting.upsert({
    where: { key: "storeName" },
    update: {},
    create: { key: "storeName", value: "Tu Tienda" },
  });
  console.log("Seeded products:", products.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
