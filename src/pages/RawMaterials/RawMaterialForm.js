import React, { useState, useEffect } from "react";
import PageTitle from "../../components/Typography/PageTitle";
import {
  Button,
  Input,
  Label,
  Select,
  Card,
  CardBody,
} from "@windmill/react-ui";
import { useHistory, useParams } from "react-router-dom";
import { get, post, patch, _delete } from "../../api/axios";

function RawMaterialForm() {
  const history = useHistory();
  const { id } = useParams();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    category: "",
    size: "",
    purchase_unit: "",
    selling_unit: "",
    quantity_purchase_unit: "",
    quantity_selling_unit: "",
    purchase_price: "",
    selling_price: "",
  });

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [units, setUnits] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchRawMaterial();
    }
  }, [id]);

  const fetchDropdownData = async () => {
    try {
      setIsLoading(true);
      const [brandsRes, categoriesRes, sizesRes, unitsRes] = await Promise.all([
        get("/brands/dropdown"),
        get("/categories/dropdown"),
        get("/sizes/dropdown"),
        get("/units/dropdown"),
      ]);

      if (brandsRes.success) setBrands(brandsRes.data);
      if (categoriesRes.success) setCategories(categoriesRes.data);
      if (sizesRes.success) setSizes(sizesRes.data);
      if (unitsRes.success) setUnits(unitsRes.data);
    } catch (error) {
      console.error("Error fetching dropdown data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRawMaterial = async () => {
    try {
      setIsLoading(true);
      const response = await get(`/raw-materials/${id}`);
      if (response.success) {
        const rawMaterial = response.data;
        setFormData({
          name: rawMaterial.name || "",
          brand: rawMaterial.brand?._id || "",
          category: rawMaterial.category?._id || "",
          size: rawMaterial.size?._id || "",
          purchase_unit: rawMaterial.purchase_unit?._id || "",
          selling_unit: rawMaterial.selling_unit?._id || "",
          quantity_purchase_unit: rawMaterial.quantity_purchase_unit || "",
          quantity_selling_unit: rawMaterial.quantity_selling_unit || "",
          purchase_price: rawMaterial.purchase_price || "",
          selling_price: rawMaterial.selling_price || "",
        });
      }
    } catch (error) {
      console.error("Error fetching raw material:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      alert("Name is required");
      return;
    }

    try {
      setIsSaving(true);

      if (isEditing) {
        await patch(`/raw-materials/${id}`, formData);
      } else {
        await post("/raw-materials", formData);
      }
      history.push("/app/raw-materials");
    } catch (error) {
      console.error("Error saving raw material:", error);
      alert("Failed to save raw material. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  return (
    <>
      <Card className="mt-8 shadow-md">
        <CardBody>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <Button
                layout="outline"
                type="button"
                onClick={() => history.push("/app/raw-materials")}
              >
                &larr; Back to Raw Materials
              </Button>
            </div>

            <PageTitle>
              {isEditing ? "Edit Raw Material" : "Create Raw Material"}
            </PageTitle>

            <div className="grid grid-cols-1 gap-6 mt-4 sm:grid-cols-2">
              <Label>
                <span>Name*</span>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1"
                  placeholder="Raw Material Name"
                  required
                />
              </Label>

              <Label>
                <span>Brand</span>
                <Select
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  className="mt-1"
                >
                  <option value="">Select Brand</option>
                  {brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </Select>
              </Label>

              <Label>
                <span>Category</span>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="mt-1"
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </Label>

              <Label>
                <span>Size</span>
                <Select
                  name="size"
                  value={formData.size}
                  onChange={handleInputChange}
                  className="mt-1"
                >
                  <option value="">Select Size</option>
                  {sizes.map((size) => (
                    <option key={size._id} value={size._id}>
                      {size.name}
                    </option>
                  ))}
                </Select>
              </Label>

              <Label>
                <span>Purchase Unit</span>
                <Select
                  name="purchase_unit"
                  value={formData.purchase_unit}
                  onChange={handleInputChange}
                  className="mt-1"
                >
                  <option value="">Select Purchase Unit</option>
                  {units.map((unit) => (
                    <option key={unit._id} value={unit._id}>
                      {unit.name}
                    </option>
                  ))}
                </Select>
              </Label>

              <Label>
                <span>Selling Unit</span>
                <Select
                  name="selling_unit"
                  value={formData.selling_unit}
                  onChange={handleInputChange}
                  className="mt-1"
                >
                  <option value="">Select Selling Unit</option>
                  {units.map((unit) => (
                    <option key={unit._id} value={unit._id}>
                      {unit.name}
                    </option>
                  ))}
                </Select>
              </Label>

              <Label>
                <span>Purchase Price (PKR)</span>
                <Input
                  name="purchase_price"
                  type="number"
                  value={formData.purchase_price}
                  onChange={handleInputChange}
                  className="mt-1"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </Label>

              <Label>
                <span>Selling Price (PKR)</span>
                <Input
                  name="selling_price"
                  type="number"
                  value={formData.selling_price}
                  onChange={handleInputChange}
                  className="mt-1"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </Label>

              <Label>
                <span>Quantity (Purchase Unit)</span>
                <Input
                  name="quantity_purchase_unit"
                  type="number"
                  value={formData.quantity_purchase_unit}
                  onChange={handleInputChange}
                  className="mt-1"
                  placeholder="0"
                  min="0"
                  step="0.01"
                />
              </Label>

              <Label>
                <span>Quantity (Selling Unit)</span>
                <Input
                  name="quantity_selling_unit"
                  type="number"
                  value={formData.quantity_selling_unit}
                  onChange={handleInputChange}
                  className="mt-1"
                  placeholder="0"
                  min="0"
                  step="0.01"
                />
              </Label>
            </div>

            <div className="mt-6">
              <Button className="mr-4" type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : isEditing ? "Update" : "Create"}
              </Button>
              <Button
                layout="outline"
                onClick={() => history.push("/app/raw-materials")}
                type="button"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
}

export default RawMaterialForm;
