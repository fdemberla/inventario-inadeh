# Sistema de Diseño Estandarizado

Sistema integral de tokens de diseño y componentes UI reutilizables para el app de Inventario INADEH.

## 📦 Componentes Disponibles

### 1. **Button** - Componente de Botón

Botón reutilizable con múltiples variantes y tamaños.

```tsx
import { Button } from "@/app/components/ui";

// Variante primaria (Azul INADEH)
<Button variant="primary" size="md">
  Guardar
</Button>

// Variante secundaria (Azul tonal)
<Button variant="secondary" onClick={handleEdit}>
  Editar
</Button>

// Variante peligro (rojo)
<Button variant="danger" onClick={handleDelete}>
  Eliminar
</Button>

// Variante ghost (transparente)
<Button variant="ghost">
  Cancelar
</Button>

// Con iconos
<Button leftIcon={<SaveIcon />} variant="primary">
  Guardar
</Button>

// Loading state
<Button isLoading variant="primary">
  Procesando...
</Button>
```

**Props:**

- `variant`: "primary" | "secondary" | "danger" | "ghost" | "outline" (default: "primary")
- `size`: "sm" | "md" | "lg" (default: "md")
- `isLoading`: boolean
- `disabled`: boolean
- `leftIcon`: ReactNode
- `rightIcon`: ReactNode

---

### 2. **Input** - Componente de Campo de Entrada

Input con soporte para errores, labels, y helper text.

```tsx
import { Input } from "@/app/components/ui";

// Input básico
<Input
  type="text"
  placeholder="Nombre"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>

// Con label y error
<Input
  label="Correo electrónico"
  type="email"
  placeholder="tu@correo.com"
  error={error}
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>

// Con helper text
<Input
  label="Contraseña"
  type="password"
  placeholder="Mínimo 8 caracteres"
  helperText="Usa mayúsculas, minúsculas y números"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
/>

// Con icono
<Input
  type="search"
  placeholder="Buscar..."
  icon={<SearchIcon />}
/>
```

**Props:**

- `type`: string (default: "text")
- `placeholder`: string
- `label`: string
- `error`: string
- `helperText`: string
- `disabled`: boolean
- `icon`: ReactNode

---

### 3. **FormField** - Campo de Formulario

Wrapper que combina Input + Label + Error message.

```tsx
import { FormField } from "@/app/components/ui";

// Formulario simple
<FormField
  label="Nombre"
  placeholder="Ingrese su nombre"
  required
  error={errors.name}
  value={formData.name}
  onChange={(e) => updateForm("name", e.target.value)}
  description="Nombre completo del usuario"
/>

// Con validación
<FormField
  label="Correo"
  type="email"
  placeholder="correo@ejemplo.com"
  required
  error={errors.email}
  value={formData.email}
  onChange={(e) => updateForm("email", e.target.value)}
  helperText="Usaremos este correo para verificar tu cuenta"
/>
```

**Props:**

- `label`: string (requerido)
- `required`: boolean
- `error`: string
- `helperText`: string
- `description`: string
- ... todas las props de Input

---

### 4. **Card** - Componente de Tarjeta

Contenedor flexible con opciones de bordes, sombras, y efectos hover.

```tsx
import { Card, CardHeader, CardBody, CardFooter } from "@/app/components/ui";

// Card simple
<Card>
  <h3 className="font-bold">Título</h3>
  <p>Contenido</p>
</Card>

// Card con estructura
<Card>
  <CardHeader>
    <h2>Encabezado</h2>
  </CardHeader>
  <CardBody>
    <p>Contenido principal</p>
  </CardBody>
  <CardFooter>
    <Button variant="primary">Aceptar</Button>
  </CardFooter>
</Card>

// Card sin borde ni sombra
<Card noBorder noShadow>
  Contenido sin estilos
</Card>

// Card con efecto hover
<Card hoverable>
  <p>Haz clic en esta tarjeta</p>
</Card>
```

**Props:**

- `noPadding`: boolean
- `noBorder`: boolean
- `noShadow`: boolean
- `hoverable`: boolean

---

### 5. **Modal** - Modal Personalizado

Modal wrapper con overlay, animaciones y control total.

```tsx
import { Modal, ModalFooter } from "@/app/components/ui";
import { Button } from "@/app/components/ui";
import { useState } from "react";

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Abrir Modal</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Confirmar acción"
        description="¿Estás seguro de que deseas continuar?"
        size="md"
        footer={
          <ModalFooter>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleConfirm}>
              Confirmar
            </Button>
          </ModalFooter>
        }
      >
        <p>¿Deseas proceder con esta acción?</p>
      </Modal>
    </>
  );
}
```

**Props:**

- `isOpen`: boolean (requerido)
- `onClose`: () => void (requerido)
- `title`: string
- `description`: string
- `children`: ReactNode (requerido)
- `footer`: ReactNode
- `closeButton`: boolean (default: true)
- `size`: "sm" | "md" | "lg" | "xl" (default: "md")
- `isDismissable`: boolean (default: true)

---

### 6. **PageLayout** - Layout de Página

Estructura reutilizable para todas las páginas con breadcrumbs, título, y acciones.

```tsx
import { PageLayout } from "@/app/components/PageLayout";
import { Button } from "@/app/components/ui";
import { Card } from "@/app/components/ui";

function ProductsPage() {
  return (
    <PageLayout
      title="Gestión de Productos"
      subtitle="Administre el catálogo de productos"
      backButton={{
        href: "/dashboard",
        label: "Volver",
      }}
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Productos" },
      ]}
      actions={
        <Button variant="primary" onClick={handleCreate}>
          Crear Producto
        </Button>
      }
    >
      <Card>{/* Contenido de la página */}</Card>
    </PageLayout>
  );
}
```

**Props:**

- `title`: string (requerido)
- `subtitle`: string
- `actions`: ReactNode
- `children`: ReactNode (requerido)
- `backButton`: { href: string; label?: string }
- `breadcrumbs`: Array<{ label: string; href?: string }>

---

## ♿ Accesibilidad de los componentes (WCAG 2.1 AA)

- **`FormField` / `Input`**: cada campo tiene `id` (generado con `useId`) y su `<label htmlFor>`. Error, ayuda y descripción quedan vinculados con `aria-describedby`; `required` es nativo (el asterisco es solo visual, `aria-hidden`). Con un hijo personalizado, `FormField` le pasa `id`, `aria-describedby`, `aria-invalid` y `required`. Un `Input` sin etiqueta visible necesita `aria-label`.
- **`Modal`**: se renderiza en un *portal* sobre `<body>` (ningún contenedor puede taparlo), retiene el foco, se cierra con Escape (si `isDismissable`), enfoca el primer campo del contenido y devuelve el foco a quien lo abrió. En celular es un panel inferior. La lógica está en `hooks/useDialog.ts` y la comparte el menú "Más".
- **`IconButton`**: para botones solo con ícono. `aria-label` es obligatorio por tipo; 40 px (44 px táctil).
- **`DataTable`**: es un panel completo (borde, fondo y *padding* propios): **no lo envuelvas en `<Card>`**. Usa `caption` para su nombre accesible y `toolbar` para filtros junto a la búsqueda. Los encabezados ordenables son botones con `aria-sort`; el orden es alfabético en español (sin distinguir mayúsculas ni acentos). En celular se muestra como tarjetas.

---

## 🎨 Tokens de Diseño

Los tokens viven **solo en CSS**, en `app/globals.css` (Tailwind v4 no usa `tailwind.config.ts`; ese archivo y `lib/design-tokens.ts` se eliminaron porque Tailwind v4 los ignoraba).

### Tokens semánticos (úsalos por defecto)

Indican *para qué* es un color y cambian solos en modo oscuro: no hace falta escribir variantes `dark:`.

| Clase | Uso |
|---|---|
| `bg-canvas` | Fondo de la página |
| `bg-surface` / `bg-surface-muted` | Tarjetas, modales / rellenos suaves |
| `text-fg` / `text-fg-muted` | Texto principal / secundario |
| `border-line` | Divisores y bordes decorativos |
| `border-line-strong` | Borde de campos de formulario (≥ 3:1, WCAG 1.4.11) |
| `bg-primary` `hover:bg-primary-hover` | Acción principal (Azul INADEH) |
| `bg-danger` `hover:bg-danger-hover` | Acción destructiva |
| `text-on-primary` | Texto sobre cualquier color de relleno |
| `text-accent` | Títulos, enlaces, navegación activa (Azul) |
| `bg-success` / `bg-warning` / `bg-info` | Indicadores de estado (Verde / Naranja / Azul), no texto |
| `text-danger-fg` | Texto de error (excepción funcional) |
| `ring-focus` / `outline-focus` | Foco de teclado |

Todas las combinaciones texto/fondo cumplen **WCAG 2.1 AA (≥ 4.5:1)** en modo claro y oscuro, y el foco ≥ 3:1.

### Paleta de marca (Manual de Identidad Corporativa INADEH 2022)

**Regla:** solo los colores del manual, más sus tintes (mezcla con Blanco) y sombras (mezcla con Negro). No se agregan otros tonos ni degradados.

| Token | Hex | Rol |
|---|---|---|
| `brand-azul` | `#004A98` (Pantone 2945 C) | **Dominante**: acción principal, títulos, enlaces. Texto blanco sobre azul: 8.63:1 |
| `brand-verde` | `#44A147` (Pantone 7738 C) | Apoyo: indicadores de éxito, segunda serie de gráficos. **No es color de texto** (3.26:1) |
| `brand-naranja` | `#ED7625` (Pantone 158 C) | Acento: íconos decorativos e indicadores de aviso. **No es color de texto** (2.91:1) |
| `brand-gris` | `#D1D3D4` | Bordes y divisores; el fondo de la app es Gris al 30% |
| Blanco / Negro | | Superficies y texto (el texto neutro es Negro al 87% y al 64%) |

**Reglas de uso:**
- Texto sobre fondo claro: Negro o Azul (títulos de página y cifras en Azul). Texto sobre Azul: Blanco.
- Botón principal: `primary` (Azul). Secundario: `secondary` (Azul tonal). Sobre fondos azules: `inverse` (blanco con texto azul).
- El estado (éxito, aviso, error) va en un indicador (punto, ícono o barra lateral), nunca como color del texto.
- Logo: siempre el archivo oficial, sin recortes ni efectos, sobre blanco (o la versión blanca sobre Azul), con área de protección.

**Excepciones a confirmar con Comunicación:**
- **Rojo de error** (`--danger`): no está en la paleta, pero los errores y las acciones destructivas deben reconocerse.
- **Modo oscuro**: el manual no lo define; se deriva de Negro (superficies), Blanco (texto) y Azul aclarado con Blanco al 50% (enlaces y foco).

### Otros tokens

- Tipografía (manual de marca): `font-sans` = **Roboto Condensed** (cuerpo e interfaz) y `font-display` = **Barlow Condensed** (títulos `h1`–`h3`), cargadas con `next/font` en `app/layout.tsx`.
- Animaciones: `animate-fade-in`, `animate-zoom-in`, `animate-slide-up`. Todas se desactivan con `prefers-reduced-motion`.

---

## 🌙 Dark Mode

El modo oscuro sigue la **preferencia del sistema operativo** (`prefers-color-scheme`), igual que la variante `dark:` de Tailwind v4. Los tokens semánticos ya cambian solos; usa `dark:` solo para casos especiales. No hay selector manual de tema.

---

## 📱 Responsive Design

Los componentes son totalmente responsivos desde WVGA (800x480):

```tsx
// Usa clases Tailwind estándar
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <Card>...</Card>
  <Card>...</Card>
  <Card>...</Card>
</div>

// O crea componentes específicos
<PageLayout title="Responsive Example">
  <div className="flex flex-col gap-4 md:flex-row">
    <div className="flex-1">Columna 1</div>
    <div className="flex-1">Columna 2</div>
  </div>
</PageLayout>
```

**Breakpoints disponibles:**

- `base` (0px) - Móvil
- `sm` (640px) - Tablet pequeña
- `md` (768px) - Tablet
- `lg` (1024px) - Desktop
- `xl` (1280px) - Desktop grande
- `2xl` (1536px) - Ultra wide

---

## 🛠️ Utilidades

Funciones auxiliares en `@/lib/utils`:

```tsx
import { cn, formatDate, formatCurrency, getErrorMessage } from "@/lib/utils";

// Combinar clases CSS
cn("px-4", error && "border-red-500", className);

// Formatear fecha
formatDate(new Date()); // "13 de enero de 2026"

// Formatear moneda
formatCurrency(1500); // "$1,500.00 MXN"

// Obtener mensaje de error
getErrorMessage(error); // "Error message"
```

---

## 📋 Ejemplo Completo de Página

```tsx
"use client";

import { useState } from "react";
import { PageLayout } from "@/app/components/PageLayout";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  FormField,
  Modal,
  ModalFooter,
} from "@/app/components/ui";

export default function ProductsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    // Validar
    if (!formData.name)
      setErrors({ ...errors, name: "El nombre es requerido" });
    // Guardar
    setIsModalOpen(false);
  };

  return (
    <PageLayout
      title="Gestión de Productos"
      subtitle="Administre el catálogo"
      actions={
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          Crear Producto
        </Button>
      }
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Productos" },
      ]}
    >
      {/* Contenido */}
      <Card>
        <CardHeader>
          <h3 className="font-bold">Productos Disponibles</h3>
        </CardHeader>
        <CardBody>
          <p className="text-gray-600 dark:text-gray-400">
            Lista de productos del sistema
          </p>
        </CardBody>
      </Card>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Crear Nuevo Producto"
        footer={
          <ModalFooter>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Guardar
            </Button>
          </ModalFooter>
        }
      >
        <FormField
          label="Nombre del Producto"
          placeholder="Ingrese el nombre"
          required
          error={errors.name}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        <FormField
          label="Descripción"
          placeholder="Descripción del producto"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />
        <FormField
          label="Precio"
          type="number"
          placeholder="0.00"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        />
      </Modal>
    </PageLayout>
  );
}
```

---

## ✅ Checklist de Implementación

- [x] Design tokens en `app/globals.css` (semánticos + marca, AA verificado)
- [x] Componentes UI implementados (Button, Input, Card, FormField, Modal)
- [x] PageLayout para estructura de páginas
- [x] Dark mode soportado en todos los componentes
- [x] Responsive desde 800x480 (WVGA)
- [x] Tailwind config personalizado
- [x] Utilidades centralizadas (utils.ts)
- [ ] Aplicar componentes a páginas de dashboard
- [x] ~~Aplicar componentes a user-dashboard~~ (eliminado: se usa solo /dashboard)
- [ ] Aplicar componentes a login

---

## 🚀 Próximos Pasos

1. **Actualizar páginas del dashboard** para usar los nuevos componentes
2. **Reemplazar Flowbite directo** por componentes wrapper en formularios
3. **Aplicar PageLayout** a todas las páginas
4. **Completar dark mode** en todas las páginas
5. **Validar responsive design** en dispositivos reales
