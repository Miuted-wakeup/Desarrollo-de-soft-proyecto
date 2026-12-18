import "dotenv/config";
import { PrismaClient } from "../generated/client";

if (process.env.NODE_ENV === "production" && process.env.ALLOW_PRODUCTION_SEED !== "true") {
  console.error(
    "[seed] Refusing to execute sample seed when NODE_ENV=production. Set ALLOW_PRODUCTION_SEED=true only for intentional bootstrapping."
  );
  process.exit(1);
}

const prisma = new PrismaClient();

export const SEED_CATEGORIES = {
  envases: "c1111111-1111-4111-8111-111111111111",
  tapas: "c2222222-2222-4222-8222-222222222222",
  bolsas: "c3333333-3333-4333-8333-333333333333",
  tuberias: "c4444444-4444-4444-8444-444444444444",
} as const;

const CATEGORIES = [
  {
    id: SEED_CATEGORIES.envases,
    nombre: "Envases",
    descripcion: "Envases industriales y comerciales en PET y PEAD para líquidos y sólidos.",
  },
  {
    id: SEED_CATEGORIES.tapas,
    nombre: "Tapas",
    descripcion: "Tapas roscadas, flip-top y sellos de seguridad en polipropileno.",
  },
  {
    id: SEED_CATEGORIES.bolsas,
    nombre: "Bolsas",
    descripcion: "Bolsas industriales, termoencogibles y empaques flexibles de polietileno.",
  },
  {
    id: SEED_CATEGORIES.tuberias,
    nombre: "Tuberías",
    descripcion: "Tuberías rígidas y accesorios en PVC y PEAD para conducción.",
  },
] as const;

const PRODUCTS = [
  {
    id: "d1111111-1111-4111-8111-111111111101",
    categoriaId: SEED_CATEGORIES.envases,
    sku: "MAP-ENV-500",
    nombre: "Botella PET Cristal 500 ml",
    descripcion: "Botella cilíndrica grado alimenticio con rosca estándar 28 mm.",
    material: "PET",
    presentacion: "Caja x 100 unidades",
    precioReferencia: "85000.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-env-500.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111102",
    categoriaId: SEED_CATEGORIES.envases,
    sku: "MAP-ENV-1000",
    nombre: "Botella PET Cilíndrica 1000 ml",
    descripcion: "Envase de 1 litro resistente para bebidas, aceites o detergentes suaves.",
    material: "PET",
    presentacion: "Caja x 60 unidades",
    precioReferencia: "72000.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-env-1000.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111103",
    categoriaId: SEED_CATEGORIES.envases,
    sku: "MAP-ENV-GAL4",
    nombre: "Garrafa Industrial PEAD 4 Litros",
    descripcion: "Garrafa de alta resistencia química con asa ergonómica.",
    material: "PEAD",
    presentacion: "Paquete x 24 unidades",
    precioReferencia: "118000.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-env-gal4.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111104",
    categoriaId: SEED_CATEGORIES.tapas,
    sku: "MAP-TAP-28S",
    nombre: "Tapa Rosca Seguridad 28 mm",
    descripcion: "Tapa con precinto de inviolabilidad para botellas PET estándar.",
    material: "PP",
    presentacion: "Bolsa x 500 unidades",
    precioReferencia: "42000.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-tap-28s.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111105",
    categoriaId: SEED_CATEGORIES.tapas,
    sku: "MAP-TAP-38F",
    nombre: "Tapa Flip-Top Dosificadora 38 mm",
    descripcion: "Tapa abatible para envases de productos viscosos y cuidado personal.",
    material: "PP",
    presentacion: "Bolsa x 250 unidades",
    precioReferencia: "54000.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-tap-38f.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111106",
    categoriaId: SEED_CATEGORIES.bolsas,
    sku: "MAP-BOL-60X90",
    nombre: "Bolsa Industrial PEBD 60x90 cm Calibre 4",
    descripcion: "Bolsa transparente de alta resistencia para empaque de insumos y autopartes.",
    material: "PEBD",
    presentacion: "Rollo x 100 unidades",
    precioReferencia: "63500.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-bol-60x90.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111107",
    categoriaId: SEED_CATEGORIES.bolsas,
    sku: "MAP-BOL-TERMO",
    nombre: "Lámina Termoencogible PEBD 40 cm",
    descripcion: "Película termoencogible para agrupado de pacas y pallets.",
    material: "PEBD",
    presentacion: "Bobina x 25 kg",
    precioReferencia: "215000.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-bol-termo.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111108",
    categoriaId: SEED_CATEGORIES.tuberias,
    sku: "MAP-TUB-PVC110",
    nombre: "Tubo PVC Sanitario 110 mm x 6 m",
    descripcion: "Tubería rígida liviana para redes sanitarias y ventilación.",
    material: "PVC",
    presentacion: "Unidad x 6 metros",
    precioReferencia: "68900.00",
    imagenUrl: "https://cdn.mapromet.local/products/map-tub-pvc110.png",
    activo: true,
  },
  {
    id: "d1111111-1111-4111-8111-111111111109",
    categoriaId: SEED_CATEGORIES.envases,
    sku: "MAP-ENV-DESCONTINUADO",
    nombre: "Bidón PEAD 20 Litros Edición Anterior",
    descripcion: "Referencia descontinuada no disponible en catálogo publicado.",
    material: "PEAD",
    presentacion: "Unidad",
    precioReferencia: "35000.00",
    imagenUrl: null,
    activo: false,
  },
  {
    id: "d1111111-1111-4111-8111-111111111110",
    categoriaId: SEED_CATEGORIES.tapas,
    sku: "MAP-TAP-BORRADOR",
    nombre: "Tapa Pilfer Proof 30 mm (Borrador)",
    descripcion: "Producto en preparación aún no publicado al portal de clientes.",
    material: "PP",
    presentacion: "Bolsa x 300 unidades",
    precioReferencia: "49000.00",
    imagenUrl: null,
    activo: false,
  },
] as const;

async function main(): Promise<void> {
  for (const category of CATEGORIES) {
    await prisma.categoria.upsert({
      where: { id: category.id },
      update: {
        nombre: category.nombre,
        descripcion: category.descripcion,
      },
      create: category,
    });
  }

  for (const product of PRODUCTS) {
    await prisma.producto.upsert({
      where: { id: product.id },
      update: {
        categoriaId: product.categoriaId,
        sku: product.sku,
        nombre: product.nombre,
        descripcion: product.descripcion,
        material: product.material,
        presentacion: product.presentacion,
        precioReferencia: product.precioReferencia,
        imagenUrl: product.imagenUrl,
        activo: product.activo,
      },
      create: product,
    });
  }

  console.log("Catalog seed completed:", {
    categories: CATEGORIES.length,
    publishedProducts: PRODUCTS.filter((p) => p.activo).length,
    inactiveProducts: PRODUCTS.filter((p) => !p.activo).length,
  });
}

main()
  .catch((error) => {
    console.error("Catalog seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
