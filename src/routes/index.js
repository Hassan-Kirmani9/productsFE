import { lazy } from 'react'

const RawMaterials = lazy(() => import('../pages/RawMaterials/RawMaterials'))
const Components = lazy(() => import('../pages/Components/Components'))
const ComponentForm = lazy(() => import('../pages/Components/ComponentForm'))
const Products = lazy(() => import('../pages/Products/Products'))
const ProductForm = lazy(() => import('../pages/Products/ProductForm'))
const RawMaterialForm = lazy(() => import('../pages/RawMaterials/RawMaterialForm'))
const Brands = lazy(() => import('../components/Brands/Brands'))
const Sizes = lazy(() => import('../components/Sizes/Sizes'))
const Categories = lazy(() => import('../components/Categories/Categories'))
const Units = lazy(() => import('../components/Units/Units'))
const Charts = lazy(() => import('../pages/Charts'))
const Buttons = lazy(() => import('../pages/Buttons'))
const Modals = lazy(() => import('../pages/Modals'))
const Tables = lazy(() => import('../pages/Tables'))
const Page404 = lazy(() => import('../pages/404'))
const Blank = lazy(() => import('../pages/Blank'))

const routes = [
  {
    path: '/products/edit/:id',
    component: ProductForm,
    name: 'products',
  },
  {
    path: '/products/create',
    component: ProductForm,
    name: 'products',
  },
  {
    path: '/products',
    component: Products,
    name: 'products',
  },
  {
    path: '/raw-materials',
    component: RawMaterials,
    name: 'raw-materials',
  },
  {
    path: '/components',
    component: Components,
    name: 'components',
  },
  {
    path: '/raw-materials/create',
    component: RawMaterialForm,
    name: 'raw-materials',
  },
  {
    path: '/raw-materials/edit/:id',
    component: RawMaterialForm,
    name: 'raw-materials',
  },
  {
    path: '/brands',
    component: Brands,
    name: 'brands',
  },
  {
    path: '/category',
    component: Categories,
    name: 'categories',
  },
  {
    path: '/components/create',
    component: ComponentForm,
    name: 'components',
  },
  {
    path: '/components/edit/:id',
    component: ComponentForm,
    name: 'components',
  },
  {
    path: '/units',
    component: Units,
    name: 'units',
  },
  {
    path: '/sizes',
    component: Sizes,
    name: 'sizes',
  },
  {
    path: '/charts',
    component: Charts,
    name: 'charts',
  },
  {
    path: '/buttons',
    component: Buttons,
    name: 'buttons',
  },
  {
    path: '/modals',
    component: Modals,
    name: 'modals',
  },
  {
    path: '/tables',
    component: Tables,
    name: 'tables',
  },
  {
    path: '/404',
    component: Page404,
    name: '404',
  },
  {
    path: '/blank',
    component: Blank,
    name: 'blank',
  },
]

export default routes