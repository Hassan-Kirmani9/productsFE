import React, { useState, useEffect } from "react";
import {
  Button,
  Input,
  Label,
  Select,
  Card,
  CardBody,
  Badge,
} from "@windmill/react-ui";
import { useHistory, useParams } from "react-router-dom";
import { get, post, patch } from "../../api/axios";
import PageTitle from "../../components/Typography/PageTitle";

function ProductForm() {
  const history = useHistory();
  const { id } = useParams();
  const isEditing = !!id;

  // Basic form state
  const [name, setName] = useState("");
  const [productComponents, setProductComponents] = useState([
    { component: "", quantity: "1", rawMaterialRows: [] },
  ]);

  // Options for dropdowns
  const [componentOptions, setComponentOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [rawMaterialOptions, setRawMaterialOptions] = useState({});
  const [rawMaterialDetails, setRawMaterialDetails] = useState({});

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadingRawMaterials, setLoadingRawMaterials] = useState({});
  const [loadingPrices, setLoadingPrices] = useState({});

  useEffect(() => {
    console.log("ProductForm mounted, id:", id);
    console.log("isEditing:", isEditing);
    
    fetchDropdownOptions();
    if (isEditing) {
      fetchProduct();
    }
  }, [id]);

  const fetchDropdownOptions = async () => {
    try {
      setIsLoading(true);
      const [componentsRes, categoriesRes] = await Promise.all([
        get("/components/dropdown"),
        get("/categories/dropdown"),
      ]);

      if (componentsRes.success) setComponentOptions(componentsRes.data);
      if (categoriesRes.success) setCategoryOptions(categoriesRes.data);
    } catch (error) {
      console.error("Error fetching dropdown data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProduct = async () => {
    try {
      setIsLoading(true);
      const response = await get(`/products/${id}`);
      if (response.success) {
        const product = response.data;
        setName(product.name || "");

        if (product.components && product.components.length > 0) {
          const componentsWithMaterials = await Promise.all(
            product.components.map(async (comp) => {
              // Get component details to get its categories
              let componentDetail = null;
              try {
                const componentRes = await get(
                  `/components/${comp.component?._id}`
                );
                if (componentRes.success) {
                  componentDetail = componentRes.data;
                }
              } catch (error) {
                console.error("Error fetching component details:", error);
              }

              // Format raw material rows
              const rawMaterialRows = [];
              if (componentDetail && componentDetail.categories) {
                for (const cat of componentDetail.categories) {
                  const categoryId = cat.category?._id;
                  if (categoryId) {
                    // Fetch raw materials for this category
                    try {
                      const rawMaterialsRes = await get(
                        `/raw-materials/category/${categoryId}`
                      );
                      if (
                        rawMaterialsRes.success &&
                        rawMaterialsRes.data.length > 0
                      ) {
                        // Store raw materials for this category
                        setRawMaterialOptions((prev) => ({
                          ...prev,
                          [categoryId]: rawMaterialsRes.data,
                        }));

                        // Store raw material details for price lookup
                        const detailsMap = {};
                        rawMaterialsRes.data.forEach(material => {
                          detailsMap[material._id] = material;
                        });
                        setRawMaterialDetails(prev => ({
                          ...prev,
                          ...detailsMap
                        }));

                        // Create a row for this category
                        rawMaterialRows.push({
                          category: categoryId,
                          rawMaterial: "",
                          quantity: cat.quantity || "1",
                        });
                      }
                    } catch (error) {
                      console.error(
                        "Error fetching raw materials for category:",
                        error
                      );
                    }
                  }
                }
              }

              // Add raw materials that were previously selected
              if (comp.rawMaterials && comp.rawMaterials.length > 0) {
                comp.rawMaterials.forEach((rm) => {
                  const existingRow = rawMaterialRows.find(
                    (row) => row.category === rm.category?._id
                  );
                  if (existingRow) {
                    existingRow.rawMaterial = rm.id?._id || "";
                    existingRow.quantity = rm.quantity || "1";
                  } else if (rm.category?._id) {
                    rawMaterialRows.push({
                      category: rm.category?._id,
                      rawMaterial: rm.id?._id || "",
                      quantity: rm.quantity || "1",
                    });
                  }
                });
              }

              return {
                component: comp.component?._id || "",
                quantity: comp.quantity || "1",
                rawMaterialRows,
              };
            })
          );

          setProductComponents(componentsWithMaterials);
        } else {
          setProductComponents([
            { component: "", quantity: "1", rawMaterialRows: [] },
          ]);
        }
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComponentChange = async (index, field, value) => {
    const updatedComponents = [...productComponents];

    if (field === "component" && value !== updatedComponents[index].component) {
      // If component is changed, we need to fetch its categories and raw materials
      setLoadingRawMaterials((prev) => ({ ...prev, [index]: true }));

      try {
        const componentRes = await get(`/components/${value}`);
        if (componentRes.success) {
          const component = componentRes.data;
          const rawMaterialRows = [];

          // For each category, fetch raw materials
          if (component.categories) {
            for (const cat of component.categories) {
              const categoryId = cat.category?._id;
              if (categoryId) {
                // Check if we already have raw materials for this category
                if (!rawMaterialOptions[categoryId]) {
                  // Fetch raw materials for this category
                  try {
                    const rawMaterialsRes = await get(
                      `/raw-materials/category/${categoryId}`
                    );
                    if (rawMaterialsRes.success) {
                      // Store raw materials for this category
                      setRawMaterialOptions((prev) => ({
                        ...prev,
                        [categoryId]: rawMaterialsRes.data,
                      }));

                      // Store raw material details for price lookup
                      const detailsMap = {};
                      rawMaterialsRes.data.forEach(material => {
                        detailsMap[material._id] = material;
                      });
                      setRawMaterialDetails(prev => ({
                        ...prev,
                        ...detailsMap
                      }));
                    }
                  } catch (error) {
                    console.error(
                      "Error fetching raw materials for category:",
                      error
                    );
                  }
                }

                // Create a row for this category
                rawMaterialRows.push({
                  category: categoryId,
                  rawMaterial: "",
                  quantity: cat.quantity || "1",
                });
              }
            }
          }

          updatedComponents[index] = {
            ...updatedComponents[index],
            component: value,
            rawMaterialRows,
          };
        }
      } catch (error) {
        console.error("Error fetching component details:", error);
      } finally {
        setLoadingRawMaterials((prev) => ({ ...prev, [index]: false }));
      }
    } else if (field.startsWith("rawMaterial_")) {
      // Update a raw material row
      const rowIndex = parseInt(field.split("_")[1]);
      updatedComponents[index].rawMaterialRows[rowIndex] = {
        ...updatedComponents[index].rawMaterialRows[rowIndex],
        ...value,
      };
    } else {
      // Update a regular field
      updatedComponents[index][field] = value;
    }

    setProductComponents(updatedComponents);
  };

  const addComponentRow = () => {
    setProductComponents([
      ...productComponents,
      { component: "", quantity: "1", rawMaterialRows: [] },
    ]);
  };

  const removeComponentRow = (index) => {
    if (productComponents.length > 1) {
      setProductComponents(productComponents.filter((_, i) => i !== index));
    }
  };

  const addRawMaterialRow = (componentIndex, categoryId) => {
    const updatedComponents = [...productComponents];

    if (!updatedComponents[componentIndex].rawMaterialRows) {
      updatedComponents[componentIndex].rawMaterialRows = [];
    }

    updatedComponents[componentIndex].rawMaterialRows.push({
      category: categoryId || "",
      rawMaterial: "",
      quantity: "1",
    });

    setProductComponents(updatedComponents);
  };

  const removeRawMaterialRow = (componentIndex, materialIndex) => {
    const updatedComponents = [...productComponents];
    updatedComponents[componentIndex].rawMaterialRows = updatedComponents[
      componentIndex
    ].rawMaterialRows.filter((_, i) => i !== materialIndex);
    setProductComponents(updatedComponents);
  };

  const handleRawMaterialChange = async (
    componentIndex,
    materialIndex,
    field,
    value
  ) => {
    const updatedComponents = [...productComponents];

    updatedComponents[componentIndex].rawMaterialRows[materialIndex][field] =
      value;

    // If category changes, clear raw material selection
    if (field === "category") {
      updatedComponents[componentIndex].rawMaterialRows[
        materialIndex
      ].rawMaterial = "";
    }

    // If raw material changes, fetch its details to get the price
    if (field === "rawMaterial" && value) {
      // Create a unique key for this raw material row
      const priceKey = `${componentIndex}-${materialIndex}`;
      
      // Set loading state for this price
      setLoadingPrices(prev => ({ ...prev, [priceKey]: true }));
      
      try {
        const response = await get(`/raw-materials/${value}`);
        if (response.success) {
          setRawMaterialDetails(prev => ({
            ...prev,
            [value]: response.data
          }));
        }
      } catch (error) {
        console.error("Error fetching raw material details:", error);
      } finally {
        // Clear loading state
        setLoadingPrices(prev => ({ ...prev, [priceKey]: false }));
      }
    }

    setProductComponents(updatedComponents);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name) {
      alert("Name is required");
      return;
    }

    // Validate components
    const validComponents = productComponents
      .filter((comp) => comp.component && comp.quantity)
      .map((comp) => {
        const formattedComponent = {
          component: comp.component,
          quantity: comp.quantity,
        };

        // Process raw materials if any
        if (comp.rawMaterialRows && comp.rawMaterialRows.length > 0) {
          const validRawMaterials = comp.rawMaterialRows
            .filter((rm) => rm.category && rm.rawMaterial && rm.quantity)
            .map((rm) => ({
              id: rm.rawMaterial,
              category: rm.category,
              quantity: rm.quantity,
            }));

          if (validRawMaterials.length > 0) {
            formattedComponent.rawMaterials = validRawMaterials;
          }
        }

        return formattedComponent;
      });

    if (validComponents.length === 0) {
      alert("At least one component is required");
      return;
    }

    try {
      setIsSaving(true);

      const formData = {
        name,
        components: validComponents,
      };

      if (isEditing) {
        await patch(`/products/${id}`, formData);
      } else {
        await post("/products", formData);
      }

      history.push("/app/products");
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Failed to save product. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Calculate total price based on quantity and unit price
  const calculateTotalPrice = (materialId, quantity) => {
    if (!materialId || !quantity) return 0;
    
    const material = rawMaterialDetails[materialId];
    if (!material || material.purchase_price === undefined) return 0;
    
    return (parseFloat(material.purchase_price) * parseFloat(quantity)).toFixed(2);
  };

  // Calculate the total price of all selected materials
  const calculateTotalProductPrice = () => {
    let total = 0;

    selectedComponents.forEach(comp => {
      if (comp.rawMaterialRows && comp.rawMaterialRows.length > 0) {
        comp.rawMaterialRows.forEach(row => {
          if (row.rawMaterial && row.quantity && rawMaterialDetails[row.rawMaterial]) {
            const materialPrice = parseFloat(rawMaterialDetails[row.rawMaterial].purchase_price) || 0;
            const quantity = parseFloat(row.quantity) || 0;
            total += materialPrice * quantity;
          }
        });
      }
    });

    return total.toFixed(2);
  };

  if (isLoading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  // Get components with selected values for the Selected Components section
  const selectedComponents = productComponents.filter(comp => comp.component);

  return (
    <>
      <Card className="mt-8 shadow-md">
        <CardBody>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <Button
                layout="outline"
                type="button"
                onClick={() => history.push("/app/products")}
              >
                &larr; Back to Products
              </Button>
            </div>

            <PageTitle>
              {isEditing ? "Edit Product" : "Create Product"}
            </PageTitle>

            <div className="mt-4">
              <Label className="block mb-6">
                <span>Product Name*</span>
                <Input
                  className="mt-1"
                  placeholder="Product Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Label>

              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">Components</h3>
                  <Button size="small" onClick={addComponentRow} type="button">
                    + Add Component
                  </Button>
                </div>

                {productComponents.map((comp, index) => (
                  <div
                    key={index}
                    className="mb-6 border rounded p-4 bg-gray-50"
                  >
                    <div className="flex flex-wrap -mx-2 mb-4">
                      <div className="px-2 w-full sm:w-2/3 mb-4 sm:mb-0">
                        <Label>
                          <span>Component</span>
                          <Select
                            className="mt-1"
                            value={comp.component}
                            onChange={(e) =>
                              handleComponentChange(
                                index,
                                "component",
                                e.target.value
                              )
                            }
                            disabled={componentOptions.length === 0}
                          >
                            <option value="">Select Component</option>
                            {componentOptions.map((component) => (
                              <option key={component._id} value={component._id}>
                                {component.name}
                              </option>
                            ))}
                          </Select>
                        </Label>
                      </div>

                      <div className="px-2 w-full sm:w-1/6 mb-4 sm:mb-0">
                        <Label>
                          <span>Quantity</span>
                          <Input
                            className="mt-1"
                            type="number"
                            placeholder="1"
                            min="1"
                            step="1"
                            value={comp.quantity}
                            onChange={(e) =>
                              handleComponentChange(
                                index,
                                "quantity",
                                e.target.value
                              )
                            }
                          />
                        </Label>
                      </div>

                      <div className="px-2 w-full sm:w-1/6 flex items-end">
                        <Button
                          layout="outline"
                          size="small"
                          type="button"
                          onClick={() => removeComponentRow(index)}
                          disabled={productComponents.length <= 1}
                          className="mt-1"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>

                    {loadingRawMaterials[index] && (
                      <div className="text-center py-4">
                        Loading raw materials...
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Selected Components Section */}
              {selectedComponents.length > 0 && (
                <div className="mt-8 mb-4">
                  <h3 className="text-lg font-semibold mb-4">Selected Components</h3>
                  
                  {selectedComponents.map((comp, index) => {
                    // Find component name
                    const componentName = componentOptions.find(
                      option => option._id === comp.component
                    )?.name || "Unknown Component";
                    
                    return (
                      <div key={`selected-${index}`} className="mb-6 border rounded p-4">
                        <div className="mb-4">
                          <h4 className="text-md font-medium">
                            {componentName} (Qty: {comp.quantity})
                          </h4>
                        </div>

                        {comp.rawMaterialRows && comp.rawMaterialRows.length > 0 ? (
                          <div className="ml-4">
                            <h5 className="text-md font-medium mb-3">Raw Materials</h5>

                            {comp.rawMaterialRows.map((row, rmIndex) => {
                              // Create a unique key for this raw material row
                              const priceKey = `${index}-${rmIndex}`;
                              const isPriceLoading = loadingPrices[priceKey];
                              
                              return (
                                <div key={rmIndex} className="grid grid-cols-5 gap-4 mb-4">
                                  <Label className="block">
                                    <span>Category</span>
                                    <Select
                                      className="mt-1"
                                      value={row.category || ""}
                                      onChange={(e) =>
                                        handleRawMaterialChange(
                                          index,
                                          rmIndex,
                                          "category",
                                          e.target.value
                                        )
                                      }
                                    >
                                      <option value="">Select Category</option>
                                      {categoryOptions.map((categoryItem) => (
                                        <option key={categoryItem._id} value={categoryItem._id}>
                                          {categoryItem.name}
                                        </option>
                                      ))}
                                    </Select>
                                  </Label>

                                  <Label className="block">
                                    <span>Raw Material</span>
                                    <Select
                                      className="mt-1"
                                      value={row.rawMaterial || ""}
                                      onChange={(e) =>
                                        handleRawMaterialChange(
                                          selectedComponents.findIndex(sc => sc.component === comp.component),
                                          rmIndex,
                                          "rawMaterial",
                                          e.target.value
                                        )
                                      }
                                      disabled={!row.category}
                                    >
                                      <option value="">Select Raw Material</option>
                                      {(rawMaterialOptions[row.category] || []).map(
                                        (rawMaterial) => (
                                          <option key={rawMaterial._id} value={rawMaterial._id}>
                                            {rawMaterial.name}
                                          </option>
                                        )
                                      )}
                                    </Select>
                                  </Label>

                                  <Label className="block">
                                    <span>Quantity</span>
                                    <Input
                                      className="mt-1"
                                      type="number"
                                      placeholder="0"
                                      min="0"
                                      step="1"
                                      value={row.quantity || ""}
                                      onChange={(e) =>
                                        handleRawMaterialChange(
                                          selectedComponents.findIndex(sc => sc.component === comp.component),
                                          rmIndex,
                                          "quantity",
                                          e.target.value
                                        )
                                      }
                                    />
                                  </Label>

                                  <Label className="block">
                                    <span>Unit Price</span>
                                    {isPriceLoading ? (
                                      <div className="mt-2 text-center">
                                        <div className="animate-pulse bg-gray-200 h-8 rounded w-full"></div>
                                        <div className="text-sm text-gray-500 mt-1">Loading...</div>
                                      </div>
                                    ) : (
                                      <>
                                        <Input
                                          className="mt-1 bg-gray-100"
                                          type="text"
                                          value={row.rawMaterial && rawMaterialDetails[row.rawMaterial] 
                                            ? rawMaterialDetails[row.rawMaterial].purchase_price || "N/A"
                                            : "N/A"
                                          }
                                          readOnly
                                          disabled
                                        />
                                        {row.rawMaterial && rawMaterialDetails[row.rawMaterial] && row.quantity && (
                                          <div className="text-sm text-gray-600 mt-1">
                                            Total: {calculateTotalPrice(row.rawMaterial, row.quantity)}
                                          </div>
                                        )}
                                      </>
                                    )}
                                  </Label>

                                  <div className="flex items-end pb-2">
                                    <Button
                                      layout="outline"
                                      size="small"
                                      type="button"
                                      className="mt-6"
                                      onClick={() =>
                                        removeRawMaterialRow(selectedComponents.findIndex(sc => sc.component === comp.component), rmIndex)
                                      }
                                    >
                                      ✕
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}

                            <Button
                              size="small"
                              type="button"
                              onClick={() => addRawMaterialRow(selectedComponents.findIndex(sc => sc.component === comp.component))}
                              className="mt-2"
                            >
                              + Add Raw Material
                            </Button>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-600">
                            No raw materials configured for this component
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Total Price for all selected components */}
                  {selectedComponents.some(comp => 
                    comp.rawMaterialRows && 
                    comp.rawMaterialRows.some(row => 
                      row.rawMaterial && 
                      rawMaterialDetails[row.rawMaterial] && 
                      row.quantity
                    )
                  ) && (
                    <div className="mt-6 p-4 bg-gray-100 rounded-lg border">
                      <div className="flex justify-between items-center">
                        <h4 className="text-lg font-semibold">Total Price:</h4>
                        <div className="text-xl font-bold">
                          ${calculateTotalProductPrice()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6">
              <Button className="mr-4" type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : isEditing ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
}

export default ProductForm;