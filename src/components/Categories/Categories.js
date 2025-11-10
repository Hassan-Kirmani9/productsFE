import React, { useState, useEffect } from "react";
import PageTitle from "../../components/Typography/PageTitle";
import {
  TableBody,
  TableContainer,
  Table,
  TableHeader,
  TableCell,
  TableRow,
  TableFooter,
  Pagination,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Label,
} from "@windmill/react-ui";
import { get, post, _delete } from "../../api/axios";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setDisplayData(
      categories.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, categories]);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const response = await get("/category");
      if (response.success) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      try {
        const response = await _delete(`/categories/${id}`);
        if (response.success) {
          setCategories((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error("Error deleting category:", error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  const openModal = () => {
    setNewCategoryName("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async () => {
    if (!newCategoryName.trim()) {
      alert("Category name is required");
      return;
    }

    try {
      setIsSaving(true);
      const response = await post("/categories", { name: newCategoryName });
      if (response.success) {
        setCategories([...categories, response.data]);
        closeModal();
      }
    } catch (error) {
      console.error("Error creating category:", error);
      alert("Failed to create category. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Categories</PageTitle>
        <div>
          <button
            onClick={openModal}
            className="mt-6 bg-black text-white rounded-lg px-2 py-2"
          >
            + Add Category
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-4">Loading...</div>
      ) : (
        <TableContainer className="mb-8">
          <Table>
            <TableHeader>
              <tr>
                <TableCell>Name</TableCell>
                <TableCell>Actions</TableCell>
              </tr>
            </TableHeader>
            <TableBody>
              {displayData.length > 0 ? (
                displayData.map((category) => (
                  <TableRow key={category._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{category.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Delete"
                          onClick={() => handleDelete(category._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan="2">
                    <div className="text-center py-4">
                      No categories found. Add one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {categories.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={categories.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Categories navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}

      {/* Add Category Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <ModalHeader>Add New Category</ModalHeader>
        <ModalBody>
          <Label>
            <span>Category Name*</span>
            <Input
              className="mt-1"
              placeholder="Enter category name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              required
            />
          </Label>
        </ModalBody>
        <ModalFooter>
          <div className="hidden sm:block">
            <Button layout="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
          <div className="hidden sm:block">
            <Button onClick={handleSubmit} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
          <div className="block w-full sm:hidden">
            <Button block size="large" layout="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
          <div className="block w-full sm:hidden">
            <Button
              block
              size="large"
              onClick={handleSubmit}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </ModalFooter>
      </Modal>
    </>
  );
}

export default Categories;
