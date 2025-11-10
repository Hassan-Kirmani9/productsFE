import React, { useState, useEffect } from "react";
import {
  Button,
  Input,
  Label,
  Select,
  Card,
  CardBody,
} from "@windmill/react-ui";
import { useHistory, useParams } from "react-router-dom";
import { get, post, patch } from "../../api/axios";
import PageTitle from "../../components/Typography/PageTitle";

function ComponentForm() {
  const history = useHistory();
  const { id } = useParams();
  const isEditing = !!id;

  const [name, setName] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCategoryOptions();
    if (isEditing) {
      fetchComponent();
    } else {
      setCategories([{ category: "", quantity: "1" }]);
    }
  }, [id]);

  const fetchCategoryOptions = async () => {
    try {
      setIsLoading(true);
      const response = await get("/categories/dropdown");
      if (response.success) {
        setCategoryOptions(response.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComponent = async () => {
    try {
      setIsLoading(true);
      const response = await get(`/components/${id}`);
      if (response.success) {
        const component = response.data;
        setName(component.name || "");

        if (component.categories && component.categories.length > 0) {
          const formattedCategories = component.categories.map((cat) => ({
            category: cat.category?._id || "",
            quantity: cat.quantity || "1",
          }));
          setCategories(formattedCategories);
        } else {
          setCategories([{ category: "", quantity: "1" }]);
        }
      }
    } catch (error) {
      console.error("Error fetching component:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryChange = (index, field, value) => {
    const updatedCategories = [...categories];
    updatedCategories[index][field] = value;
    setCategories(updatedCategories);
  };

  const addCategoryRow = () => {
    setCategories([...categories, { category: "", quantity: "1" }]);
  };

  const removeCategoryRow = (index) => {
    if (categories.length > 1) {
      const updatedCategories = categories.filter((_, i) => i !== index);
      setCategories(updatedCategories);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name) {
      alert("Name is required");
      return;
    }

    const validCategories = categories.filter(
      (cat) => cat.category && cat.quantity
    );
    if (validCategories.length === 0) {
      alert("At least one category with quantity is required");
      return;
    }

    try {
      setIsSaving(true);

      const formData = {
        name,
        categories: validCategories,
      };

      if (isEditing) {
        await patch(`/components/${id}`, formData);
      } else {
        await post("/components", formData);
      }
      history.push("/app/components");
    } catch (error) {
      console.error("Error saving component:", error);
      alert("Failed to save component. Please try again.");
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
                onClick={() => history.push("/app/components")}
              >
                &larr; Back to Components
              </Button>
            </div>

            <PageTitle>
              {isEditing ? "Edit Component" : "Create Component"}
            </PageTitle>

            <div className="mt-4">
              <Label className="block mb-6">
                <span>Component Name*</span>
                <Input
                  className="mt-1"
                  placeholder="Component Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Label>

              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">Categories</h3>
                  <Button size="small" onClick={addCategoryRow} type="button">
                    + Add Category
                  </Button>
                </div>

                {categories.map((cat, index) => (
                  <div
                    key={index}
                    className="flex flex-wrap -mx-2 mb-4 p-3 border rounded"
                  >
                    <div className="px-2 w-full sm:w-1/2 mb-4 sm:mb-0">
                      <Label>
                        <span>Category</span>
                        <Select
                          className="mt-1"
                          value={cat.category}
                          onChange={(e) =>
                            handleCategoryChange(
                              index,
                              "category",
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select Category</option>
                          {categoryOptions.map((categoryItem) => (
                            <option
                              key={categoryItem._id}
                              value={categoryItem._id}
                            >
                              {categoryItem.name}
                            </option>
                          ))}
                        </Select>
                      </Label>
                    </div>

                    <div className="px-2 w-full sm:w-1/4 mb-4 sm:mb-0">
                      <Label>
                        <span>Quantity</span>
                        <Input
                          className="mt-1"
                          type="number"
                          placeholder="1"
                          min="1"
                          step="1"
                          value={cat.quantity}
                          onChange={(e) =>
                            handleCategoryChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                        />
                      </Label>
                    </div>

                    <div className="px-2 w-full sm:w-1/4 flex items-end">
                      <Button
                        layout="outline"
                        size="small"
                        type="button"
                        onClick={() => removeCategoryRow(index)}
                        disabled={categories.length <= 1}
                        className="mt-1"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <Button className="mr-4" type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : isEditing ? "Update" : "Create"}
              </Button>
              <Button
                layout="outline"
                onClick={() => history.push("/app/components")}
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

export default ComponentForm;
