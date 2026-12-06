# Dos Puertos – Control Operativo & Liquidaciones

Sistema web administrativo para gestión de viajes, facturación, liquidación a conductores y análisis de rentabilidad.

## Características

- **Autenticación** con roles (Admin / Operador)
- **Módulo de Viajes / Facturación**: registro por OT, edición de costos y totales a facturar
- **Liquidaciones a pilotos**: tarifas, viáticos, bonos, descuentos y anticipos
- **Motor de métricas**: Ganancia Neta por viaje, eficiencia Q/km, alertas de rentabilidad
- **Dashboard** con KPIs y gráficos interactivos (barras, línea, circular)
- **Responsive** (móvil + escritorio)
- Datos reales del Excel importados como seed

## Requisitos

- Node.js 18+
- npm o pnpm

## Instalación rápida

```bash
cd dos-puertos-logistica
npm install
cp .env.example .env   # ya existe .env con valores por defecto
npx prisma db push
npm run db:seed
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

### Credenciales demo

| Rol       | Email                      | Contraseña   |
|-----------|----------------------------|--------------|
| Admin     | admin@dospurtos.com        | admin123     |
| Operador  | operador@dospurtos.com     | operador123  |

## Scripts útiles

| Comando            | Descripción                          |
|--------------------|--------------------------------------|
| `npm run dev`      | Servidor de desarrollo               |
| `npm run build`    | Build de producción                  |
| `npm run db:setup` | Crear tablas + seed de datos         |
| `npm run db:seed`  | Solo volver a cargar datos           |

## Estructura principal

```
src/
  app/
    dashboard/     → Panel principal + gráficos
    viajes/        → Listado y gestión de OTs
    liquidaciones/ → Pagos a pilotos
    conductores/   → Catálogo de pilotos/unidades
    login/         → Autenticación
  components/      → Sidebar, Charts, etc.
  lib/             → prisma, auth, utils (cálculos)
prisma/
  schema.prisma    → Modelos
  seed.ts          → Carga de datos del Excel
```

## Cálculo de Ganancia Neta (por OT)

```
Ingreso Bruto Real = Total a Facturar + Costo Combustible
Gasto Total        = Tarifa Piloto + Viáticos + Bonos + Costo Combustible
Ganancia Neta      = Ingreso Bruto Real − Gasto Total
```

- Verde → Ganancia Neta > 0  
- Rojo  → Ganancia Neta ≤ 0  

## Próximos pasos recomendados

1. Completar formulario de creación/edición de viaje (`/viajes/nuevo` y `/viajes/[id]`)
2. Página de liquidaciones con resumen por piloto y control de anticipos
3. Exportar a Excel (ya está la dependencia `xlsx`)
4. Filtros por rango de fechas / piloto / unidad
5. Despliegue (Vercel + SQLite o migrar a PostgreSQL)

---

Desarrollado como prototipo funcional para **Empresa de Transporte Dos Puertos**.
