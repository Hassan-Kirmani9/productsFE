/**
 * ⚠ These are used just to render the Sidebar!
 * You can include any link here, local or external.
 *
 * If you're looking to actual Router routes, go to
 * `routes/index.js`
 */
const routes = [
  {
    path: "/app/inventory", // parent path
    icon: "Category", // you'll need to add this icon
    name: "Inventory", // parent name
    routes: [
      // subroutes
      {
        path: "/app/brands",
        name: "Brands",
      },
      {
        path: "/app/sizes",
        name: "Sizes",
      },
      {
        path: "/app/units",
        name: "Units",
      },
      {
        path: "/app/category",
        name: "Category",
      },
     
    ],
  },
  
  {
    path: "/app/raw-materials", // the url
    icon: "RawMaterial", // the component being exported from icons/index.js
    name: "Raw Materials", // name that appear in Sidebar
  },
  {
    path: "/app/components",
    icon: "Component",
    name: "Components",
  },
  {
    path: "/app/products",
    icon: "Product",
    name: "Products",
  },
];

export default routes;
