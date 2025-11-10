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

function Brands() {
  const [brands, setBrands] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const resultsPerPage = 10;

  useEffect(() => {
    fetchBrands();
  }, []);

  useEffect(() => {
    setDisplayData(
      brands.slice((page - 1) * resultsPerPage, page * resultsPerPage)
    );
  }, [page, brands]);

  const fetchBrands = async () => {
    try {
      setIsLoading(true);
      const response = await get("/brands");
      if (response.success) {
        setBrands(response.data);
      }
    } catch (error) {
      console.error("Error fetching brands:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      try {
        const response = await _delete(`/brands/${id}`);
        if (response.success) {
          setBrands((prev) => prev.filter((item) => item._id !== id));
        }
      } catch (error) {
        console.error("Error deleting brand:", error);
      }
    }
  };

  const onPageChange = (p) => {
    setPage(p);
  };

  const openModal = () => {
    setNewBrandName("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async () => {
    if (!newBrandName.trim()) {
      alert("Brand name is required");
      return;
    }

    try {
      setIsSaving(true);
      const response = await post("/brands", { name: newBrandName });
      if (response.success) {
        setBrands([...brands, response.data]);
        closeModal();
      }
    } catch (error) {
      console.error("Error creating brand:", error);
      alert("Failed to create brand. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="flex justify-between mb-6">
        <PageTitle>Brands</PageTitle>
        <div>
          <button
            onClick={openModal}
            className="mt-6 bg-black text-white rounded-lg px-2 py-2"
          >
            + Add Brand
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
                displayData.map((brand) => (
                  <TableRow key={brand._id}>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <div>
                          <p className="font-semibold">{brand.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-4">
                        <Button
                          layout="link"
                          size="small"
                          aria-label="Delete"
                          onClick={() => handleDelete(brand._id)}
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
                      No brands found. Add one to get started.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {brands.length > 0 && (
            <TableFooter>
              <Pagination
                totalResults={brands.length}
                resultsPerPage={resultsPerPage}
                onChange={onPageChange}
                label="Brands navigation"
              />
            </TableFooter>
          )}
        </TableContainer>
      )}

      {/* Add Brand Modal */}
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <ModalHeader>Add New Brand</ModalHeader>
        <ModalBody>
          <Label>
            <span>Brand Name*</span>
            <Input
              className="mt-1"
              placeholder="Enter brand name"
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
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

export default Brands;
